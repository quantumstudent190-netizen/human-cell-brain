/* One real human neuron, in x86-64 assembly (AVX2 + FMA). No C, no library.
   int run(Args *a)   rcx = a. Returns 0 = done, 1 = voltage or calcium left the known range (stopped there).
   W neurons run side by side: W=1 uses single numbers, W=8,16,32.. uses K = W/8 registers of 8.
   Rows of the tree are W floats. Gates are 16 floats per neuron:
   0 Im 1 Ih 2 NaTs.m 3 NaTs.h 4 Nap.h 5 K_P.m 6 K_P.h 7 K_T.m 8 K_T.h 9 Kv3 10 HVA.m 11 HVA.h 12 LVA.m 13 LVA.h 14 Nap.m 15 SK.z */
#define RS (W*4)
#if W == 1
# define K 1
# define R(n) %xmm##n
# define MOV vmovss
# define ALL vmovss
# define ADD vaddss
# define MUL vmulss
# define DIV vdivss
# define FMA213 vfmadd213ss
# define FMA231 vfmadd231ss
#else
# define K (W/8)
# define R(n) %ymm##n
# define MOV vmovups
# define ALL vbroadcastss
# define ADD vaddps
# define MUL vmulps
# define DIV vdivps
# define FMA213 vfmadd213ps
# define FMA231 vfmadd231ps
#endif
/* Args: 8 bytes each, then floats */
#define N 0
#define STEPS 8
#define S0 16
#define S1 24
#define INJ 32          /* byte offset of the row that gets the input */
#define PARENT 40       /* 8-byte row offsets */
#define CDT 48
#define F 56
#define INV 64
#define TAB 72
#define CATAB 80        /* pairs: SK target, calcium battery */
#define G 88
#define V 96
#define GATE 104
#define CA 112
#define AMP 120
#define SPIKES 128
#define TRACE 136
#define SCRATCH 144     /* n rows, then rows: conductance, current, calcium current, old voltage */
#define VMIN 152
#define DVINV 156
#define ROWMAX 160
#define CAINV 164
#define CAMAX 168
#define D0 172
#define EPAS 176
#define ENA 180         /* batteries, counted from EPAS */
#define EK 184
#define EH 188
#define CAMIN 192
#define CADECAY 196
#define CAGAIN 200
#define ZDECAY 204
#define VSPIKE 208
#define g(k) (k*RS)(%rbp,%r13)
#define x(k) (k*4)(%r14)

        .section .drectve,"yn"
        .ascii  " -export:run"
        .text
        .globl  _DllMainCRTStartup
_DllMainCRTStartup:
        movl    $1, %eax
        ret

        .globl  run
        .p2align 5
run:
        push %rbx; push %rbp; push %rdi; push %rsi; push %r12; push %r13; push %r14; push %r15
        subq    $72, %rsp
        vmovups %xmm6, (%rsp)
        vmovups %xmm7, 16(%rsp)
        vmovups %xmm8, 32(%rsp)
        vstmxcsr 48(%rsp)               /* numbers too tiny to matter count as 0: they are very slow */
        movl    48(%rsp), %eax
        orl     $0x8040, %eax
        movl    %eax, 52(%rsp)
        vldmxcsr 52(%rsp)
        movq    %rcx, %rdi
        movq    $0, 64(%rsp)            /* t */
        movq    V(%rdi), %rax
        movq    SCRATCH(%rdi), %rcx
        movq    PARENT(%rdi), %rdx
        movq    F(%rdi), %r9
        imulq   $RS, N(%rdi), %r12
        addq    %rcx, %r12              /* rows after the tree */

.Lstep: movq    64(%rsp), %r10
        cmpq    STEPS(%rdi), %r10
        jge     .Lok

/* 1. channels of each cell body: how open, how much current */
        movq    G(%rdi), %rbp
        movq    GATE(%rdi), %r14
        movq    CATAB(%rdi), %r8
        movq    CA(%rdi), %rsi
        xorl    %r13d, %r13d
.Lcur:  vmovss  x(2), %xmm1             /* NaTs: g m^3 h */
        vmulss  %xmm1, %xmm1, %xmm0
        vmulss  %xmm1, %xmm0, %xmm0
        vmulss  x(3), %xmm0, %xmm0
        vmulss  g(2), %xmm0, %xmm0
        vmovss  x(14), %xmm1            /* Nap: g m h */
        vmulss  x(4), %xmm1, %xmm1
        vfmadd231ss g(3), %xmm1, %xmm0  /* xmm0 = sodium */
        vmovss  x(0), %xmm2             /* Im: g m */
        vmulss  g(0), %xmm2, %xmm2
        vmovss  x(5), %xmm1             /* K_P: g m^2 h */
        vmulss  %xmm1, %xmm1, %xmm1
        vmulss  x(6), %xmm1, %xmm1
        vfmadd231ss g(4), %xmm1, %xmm2
        vmovss  x(7), %xmm3             /* K_T: g m^4 h */
        vmulss  %xmm3, %xmm3, %xmm1
        vmulss  %xmm1, %xmm1, %xmm1
        vmulss  x(8), %xmm1, %xmm1
        vfmadd231ss g(5), %xmm1, %xmm2
        vmovss  x(15), %xmm1            /* SK: g z */
        vfmadd231ss g(6), %xmm1, %xmm2
        vmovss  x(9), %xmm1             /* Kv3: g m */
        vfmadd231ss g(7), %xmm1, %xmm2  /* xmm2 = potassium */
        vmovss  x(1), %xmm3             /* Ih: g m */
        vmulss  g(1), %xmm3, %xmm3      /* xmm3 = mixed */
        vmovss  x(10), %xmm4            /* Ca_HVA: g m^2 h */
        vmulss  %xmm4, %xmm4, %xmm4
        vmulss  x(11), %xmm4, %xmm4
        vmulss  g(8), %xmm4, %xmm4
        vmovss  x(12), %xmm1            /* Ca_LVA: g m^2 h */
        vmulss  %xmm1, %xmm1, %xmm1
        vmulss  x(13), %xmm1, %xmm1
        vfmadd231ss g(9), %xmm1, %xmm4  /* xmm4 = calcium */
        vmovss  (%rsi,%r13), %xmm5      /* calcium battery from the table */
        vmulss  CAINV(%rdi), %xmm5, %xmm5
        vcvttss2si %xmm5, %ebx
        vcvtsi2ss %ebx, %xmm5, %xmm6
        vsubss  %xmm6, %xmm5, %xmm5
        vmovss  4(%r8,%rbx,8), %xmm6
        vmovss  12(%r8,%rbx,8), %xmm7
        vsubss  %xmm6, %xmm7, %xmm7
        vfmadd231ss %xmm5, %xmm7, %xmm6 /* from EPAS */
        vmovss  (%rax,%r13), %xmm5      /* voltage from EPAS */
        vmovss  %xmm5, (3*RS)(%r12,%r13)
        vsubss  %xmm6, %xmm5, %xmm5
        vmulss  %xmm4, %xmm5, %xmm5
        vmovss  %xmm5, (2*RS)(%r12,%r13)
        vmulss  ENA(%rdi), %xmm0, %xmm5
        vfmadd231ss EK(%rdi), %xmm2, %xmm5
        vfmadd231ss EH(%rdi), %xmm3, %xmm5
        vfmadd231ss %xmm6, %xmm4, %xmm5
        vmovss  %xmm5, RS(%r12,%r13)
        vaddss  %xmm2, %xmm0, %xmm0
        vaddss  %xmm3, %xmm0, %xmm0
        vaddss  %xmm4, %xmm0, %xmm0
        vmovss  %xmm0, (%r12,%r13)
        addq    $64, %r14
        addq    $4, %r13
        cmpq    $RS, %r13
        jb      .Lcur

/* 2a. every piece: its stored charge */
        movq    CDT(%rdi), %r8
        movq    N(%rdi), %rbx
        xorl    %r11d, %r11d
        xorl    %esi, %esi
        .p2align 5
.Lrhs:  ALL     (%r8,%r11,4), R(0)
        .set o, 0
        .rept K
        MUL     o(%rax,%rsi), R(0), R(1)
        MOV     R(1), o(%rcx,%rsi)
        .set o, o+32
        .endr
        addq    $RS, %rsi
        incq    %r11
        cmpq    %rbx, %r11
        jb      .Lrhs
/* 2b. the electrode or synapse */
        cmpq    S0(%rdi), %r10
        jl      .Lnoin
        cmpq    S1(%rdi), %r10
        jge     .Lnoin
        movq    INJ(%rdi), %rsi
        movq    AMP(%rdi), %r8
        .set o, 0
        .rept K
        MOV     o(%r8), R(1)
        ADD     o(%rcx,%rsi), R(1), R(1)
        MOV     R(1), o(%rcx,%rsi)
        .set o, o+32
        .endr
.Lnoin:
/* 2c. from the tips to the body */
        leaq    -1(%rbx), %r11
        imulq   $RS, %r11, %rsi
        .p2align 5
.Lup:   movq    (%rdx,%r11,8), %r15
        ALL     (%r9,%r11,4), R(0)
        addq    %rcx, %r15
        .set o, 0
        .rept K
        MOV     o(%rcx,%rsi), R(1)
        FMA213  o(%r15), R(0), R(1)
        MOV     R(1), o(%r15)
        .set o, o+32
        .endr
        subq    $RS, %rsi
        decq    %r11
        jnz     .Lup
/* 2d. the body */
        ALL     D0(%rdi), R(2)
        .set o, 0
        .rept K
        ADD     o(%r12), R(2), R(1)
        MOV     o(%rcx), R(0)
        ADD     (o+RS)(%r12), R(0), R(0)
        DIV     R(1), R(0), R(0)
        MOV     R(0), o(%rax)
        .set o, o+32
        .endr
/* 2e. from the body to the tips */
        movq    INV(%rdi), %r8
        movl    $1, %r11d
        movl    $RS, %esi
        .p2align 5
.Ldown: movq    (%rdx,%r11,8), %r15
        ALL     (%r8,%r11,4), R(2)
        ALL     (%r9,%r11,4), R(0)
        addq    %rax, %r15
        .set o, 0
        .rept K
        MUL     o(%rcx,%rsi), R(2), R(1)
        FMA231  o(%r15), R(0), R(1)
        MOV     R(1), o(%rax,%rsi)
        .set o, o+32
        .endr
        addq    $RS, %rsi
        incq    %r11
        cmpq    %rbx, %r11
        jb      .Ldown

/* 3. gates and calcium of each body follow the new voltage */
        movq    GATE(%rdi), %r14
        movq    CATAB(%rdi), %r8
        movq    TAB(%rdi), %r10
        movq    CA(%rdi), %rsi
        movq    SPIKES(%rdi), %rbp
        xorl    %r13d, %r13d
.Lgate: vmovss  (%rax,%r13), %xmm0
        vaddss  EPAS(%rdi), %xmm0, %xmm0        /* voltage */
        vmovss  (3*RS)(%r12,%r13), %xmm1
        vaddss  EPAS(%rdi), %xmm1, %xmm1        /* voltage before */
        vmovss  VSPIKE(%rdi), %xmm2
        vucomiss %xmm1, %xmm2                   /* spike = before < line <= now */
        jbe     .Lnospk
        vucomiss %xmm2, %xmm0
        jb      .Lnospk
        incl    (%rbp,%r13)
.Lnospk:
        vsubss  VMIN(%rdi), %xmm0, %xmm0
        vmulss  DVINV(%rdi), %xmm0, %xmm0
        vxorps  %xmm1, %xmm1, %xmm1
        vucomiss %xmm1, %xmm0
        jb      .Lbad                           /* also when it is not a number */
        vucomiss ROWMAX(%rdi), %xmm0
        jae     .Lbad
        vcvttss2si %xmm0, %ebx
        vcvtsi2ss %ebx, %xmm1, %xmm1
        vsubss  %xmm1, %xmm0, %xmm0
        vbroadcastss %xmm0, %ymm0
        shlq    $7, %rbx
        addq    %r10, %rbx
        vmovss  x(15), %xmm8                    /* keep SK */
        .set o, 0
        .rept 2
        vmovups o(%rbx), %ymm1                  /* goal */
        vmovups (o+128)(%rbx), %ymm2
        vsubps  %ymm1, %ymm2, %ymm2
        vfmadd231ps %ymm0, %ymm2, %ymm1
        vmovups (o+64)(%rbx), %ymm3             /* what stays after one step */
        vmovups (o+192)(%rbx), %ymm4
        vsubps  %ymm3, %ymm4, %ymm4
        vfmadd231ps %ymm0, %ymm4, %ymm3
        vmovups o(%r14), %ymm5
        vsubps  %ymm1, %ymm5, %ymm5
        vfmadd213ps %ymm1, %ymm3, %ymm5
        vmovups %ymm5, o(%r14)
        .set o, o+32
        .endr
        vmovss  CAMIN(%rdi), %xmm1
        vmovss  CAGAIN(%rdi), %xmm2
        vfnmadd231ss (2*RS)(%r12,%r13), %xmm2, %xmm1
        vmovss  (%rsi,%r13), %xmm0
        vsubss  %xmm1, %xmm0, %xmm0
        vfmadd132ss CADECAY(%rdi), %xmm1, %xmm0
        vmovss  %xmm0, (%rsi,%r13)
        vmulss  CAINV(%rdi), %xmm0, %xmm0
        vxorps  %xmm1, %xmm1, %xmm1
        vucomiss %xmm1, %xmm0
        jb      .Lbad
        vucomiss CAMAX(%rdi), %xmm0
        jae     .Lbad
        vcvttss2si %xmm0, %ebx
        vcvtsi2ss %ebx, %xmm1, %xmm1
        vsubss  %xmm1, %xmm0, %xmm0
        vmovss  (%r8,%rbx,8), %xmm1
        vmovss  8(%r8,%rbx,8), %xmm2
        vsubss  %xmm1, %xmm2, %xmm2
        vfmadd231ss %xmm0, %xmm2, %xmm1
        vsubss  %xmm1, %xmm8, %xmm8
        vfmadd132ss ZDECAY(%rdi), %xmm1, %xmm8
        vmovss  %xmm8, x(15)
        addq    $64, %r14
        addq    $4, %r13
        cmpq    $RS, %r13
        jb      .Lgate

        movq    64(%rsp), %r10
        movq    TRACE(%rdi), %r8
        testq   %r8, %r8
        jz      .Lnext
        vmovss  (%rax), %xmm0
        vaddss  EPAS(%rdi), %xmm0, %xmm0
        vmovss  %xmm0, (%r8,%r10,4)
.Lnext: incq    64(%rsp)
        jmp     .Lstep
.Lbad:  movl    $1, %eax
        jmp     .Lend
.Lok:   xorl    %eax, %eax
.Lend:  vldmxcsr 48(%rsp)
        vmovups (%rsp), %xmm6
        vmovups 16(%rsp), %xmm7
        vmovups 32(%rsp), %xmm8
        vzeroupper
        addq    $72, %rsp
        pop %r15; pop %r14; pop %r13; pop %r12; pop %rsi; pop %rdi; pop %rbp; pop %rbx
        ret
