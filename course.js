/* Course structure: chapters and topics from the course plan, units in dialogue order, notebook slots. */
window.COURSE = {
 "chapters": [
  {
   "n": 1,
   "title": "Foundations of numerical computation",
   "topics": [
    {
     "id": "1.1",
     "title": "Floating-point representation",
     "can": "Write x = σ·M·B^E, explain the normalized mantissa, the machine-number set M(B, l, k), overflow, underflow, uneven spacing, and the IEEE 754 binary32 layout (bias 127, hidden bit, subnormals, NaN/Inf)"
    },
    {
     "id": "1.2",
     "title": "Integer representation",
     "can": "Say why integers in range are exact and how many digits are available"
    },
    {
     "id": "1.3",
     "title": "Rounding and machine epsilon",
     "can": "Define ρ(x), derive ε = ½·B^(1−l), and find ε empirically as the largest α with 1 + α = 1"
    },
    {
     "id": "1.4",
     "title": "Pseudo-arithmetic",
     "can": "Use ⊕ ⊖ ⊗ ⊘ and show that associativity and distributivity fail"
    },
    {
     "id": "1.5",
     "title": "Absolute and relative error",
     "can": "Compute both and say which one matters when"
    },
    {
     "id": "1.5.1",
     "title": "Extinction (cancellation)",
     "can": "Spot subtraction of nearly equal numbers and rewrite a formula to avoid it"
    },
    {
     "id": "1.5.2",
     "title": "Condition number of a function",
     "can": "Compute κ = |x·f′(x)/f(x)| and read it as error amplification"
    },
    {
     "id": "1.5.3",
     "title": "Condition number of a matrix",
     "can": "Use vector and induced matrix norms, compute κ(A) and bound the error in A x = b"
    },
    {
     "id": "1.5.4",
     "title": "Condition of an algorithm (stability)",
     "can": "Separate an ill-conditioned problem from an unstable algorithm"
    },
    {
     "id": "1.6",
     "title": "Backward error analysis",
     "can": "Read a computed result as the exact answer to a nearby problem"
    }
   ]
  },
  {
   "n": 2,
   "title": "Linear system solvers",
   "topics": [
    {
     "id": "2.1",
     "title": "Gaussian elimination as LU decomposition",
     "can": "Factor A = LU, solve by forward and back substitution, state the O(n³) cost"
    },
    {
     "id": "2.1.1",
     "title": "Pivoting",
     "can": "Use permutation matrices, PA = LU, and explain why partial pivoting is needed"
    },
    {
     "id": "2.2",
     "title": "Linear fixed-point iterations",
     "can": "Write x_{k+1} = T x_k + c and check consistency"
    },
    {
     "id": "2.2.1",
     "title": "Convergence criteria",
     "can": "Use the spectral radius ρ(T) < 1 and its link to induced norms"
    },
    {
     "id": "2.2.2",
     "title": "Jacobi method",
     "can": "Implement it and use strict diagonal dominance as a convergence test"
    },
    {
     "id": "2.2.3",
     "title": "Gauss-Seidel method",
     "can": "Implement it and compare its speed with Jacobi"
    },
    {
     "id": "2.2.4",
     "title": "SOR",
     "can": "Choose the relaxation parameter ω and see its effect"
    },
    {
     "id": "2.3",
     "title": "Gradient descent",
     "can": "Restate A x = b for symmetric positive definite A as minimizing a quadratic"
    },
    {
     "id": "2.3.1",
     "title": "Geometric interpretation",
     "can": "Explain elliptic level sets and the zig-zag path"
    },
    {
     "id": "2.3.2",
     "title": "Algorithm",
     "can": "Implement steepest descent with exact line search"
    },
    {
     "id": "2.4",
     "title": "Conjugate gradient",
     "can": "Explain A-conjugate directions and termination in at most n steps"
    },
    {
     "id": "2.5",
     "title": "Pre-conditioning",
     "can": "Explain how incomplete Cholesky lowers the condition number for CG"
    }
   ]
  },
  {
   "n": 3,
   "title": "Linear least-squares problems",
   "topics": [
    {
     "id": "3.1",
     "title": "Error equations and normal equations",
     "can": "Set up A x − c = r, derive AᵀA x = Aᵀc, and say why it squares κ"
    },
    {
     "id": "3.2",
     "title": "QR decomposition",
     "can": "Solve least squares with orthogonal transformations without forming AᵀA"
    },
    {
     "id": "3.3",
     "title": "Singular value decomposition",
     "can": "State A = UΣVᵀ"
    },
    {
     "id": "3.3.1",
     "title": "Properties of the SVD",
     "can": "Read rank, norm and condition number from the singular values"
    },
    {
     "id": "3.4",
     "title": "Solution by SVD",
     "can": "Use the pseudo-inverse and handle rank-deficient problems"
    },
    {
     "id": "3.5",
     "title": "Nonlinear least squares",
     "can": "Explain Gauss-Newton as repeated linearization and why a start value matters"
    }
   ]
  },
  {
   "n": 4,
   "title": "Solving nonlinear equations",
   "topics": [
    {
     "id": "4.1",
     "title": "Condition of a root-finding problem",
     "can": "Explain why flat functions and multiple roots are ill-conditioned"
    },
    {
     "id": "4.2",
     "title": "Newton’s method",
     "can": "Derive it from the tangent line"
    },
    {
     "id": "4.2.1",
     "title": "Fixed-point theorem",
     "can": "Use contraction to prove convergence of x = F(x)"
    },
    {
     "id": "4.2.2",
     "title": "Convergence of Newton",
     "can": "Define order of convergence and show Newton is quadratic near a simple root"
    },
    {
     "id": "4.2.3",
     "title": "Newton algorithm",
     "can": "Implement it with sensible stopping criteria"
    },
    {
     "id": "4.3",
     "title": "Secant method",
     "can": "Implement it and state its order of about 1.618 without derivatives"
    },
    {
     "id": "4.4",
     "title": "Bisection method",
     "can": "Implement it and explain guaranteed but linear convergence from a bracket"
    }
   ]
  },
  {
   "n": 5,
   "title": "Nonlinear system solvers",
   "topics": [
    {
     "id": "5.1",
     "title": "Newton in n dimensions",
     "can": "Build the Jacobian, solve a linear system each step, use the Banach fixed-point theorem"
    },
    {
     "id": "5.1.1",
     "title": "Quasi-Newton",
     "can": "Explain why one approximates or reuses the Jacobian"
    },
    {
     "id": "5.2",
     "title": "Broyden method",
     "can": "Apply the rank-1 Jacobian update"
    }
   ]
  },
  {
   "n": 6,
   "title": "Scalar polynomial interpolation",
   "topics": [
    {
     "id": "6.1",
     "title": "Uniqueness",
     "can": "Prove there is at most one polynomial of degree n through n + 1 points"
    },
    {
     "id": "6.2",
     "title": "Lagrange basis",
     "can": "Construct the interpolant from Lagrange polynomials"
    },
    {
     "id": "6.3",
     "title": "Barycentric representation",
     "can": "Compute barycentric weights and evaluate cheaply and stably"
    },
    {
     "id": "6.4",
     "title": "Aitken-Neville algorithm",
     "can": "Evaluate the interpolant at one point by recursion"
    },
    {
     "id": "6.5",
     "title": "Approximation error",
     "can": "Use the error formula, the node polynomial, Runge’s phenomenon and Chebyshev nodes"
    },
    {
     "id": "6.6.1",
     "title": "Hermite interpolation",
     "can": "Interpolate values and derivatives piecewise"
    },
    {
     "id": "6.6.2",
     "title": "Cubic splines",
     "can": "Set up and solve the spline system and its end conditions"
    }
   ]
  },
  {
   "n": 7,
   "title": "Trigonometric interpolation",
   "topics": [
    {
     "id": "7.1",
     "title": "Trigonometric polynomial",
     "can": "Interpolate periodic data with sines and cosines"
    },
    {
     "id": "7.2",
     "title": "Discrete Fourier transform",
     "can": "Compute Fourier coefficients and use the Nyquist limit"
    },
    {
     "id": "7.3",
     "title": "FFT",
     "can": "Explain the divide-and-conquer split and the O(N log N) cost"
    },
    {
     "id": "7.4",
     "title": "Practical considerations",
     "can": "Handle normalization conventions, coefficient indexing, and compression by dropping small coefficients"
    }
   ]
  },
  {
   "n": 8,
   "title": "Numerical integration (quadrature)",
   "topics": [
    {
     "id": "8.1",
     "title": "Rectangular method",
     "can": "Apply it and state its error order"
    },
    {
     "id": "8.2",
     "title": "Trapezoidal method",
     "can": "Apply the composite rule and state its O(h²) error"
    },
    {
     "id": "8.3",
     "title": "Simpson’s rule",
     "can": "Apply it, state its O(h⁴) error and its degree of accuracy"
    },
    {
     "id": "8.4",
     "title": "Romberg’s method",
     "can": "Combine trapezoidal results by Richardson extrapolation"
    },
    {
     "id": "8.5",
     "title": "Gauss quadrature",
     "can": "Use Legendre nodes and weights for degree of accuracy 2N − 1"
    }
   ]
  },
  {
   "n": 9,
   "title": "Numerical differentiation",
   "topics": [
    {
     "id": "9.1",
     "title": "Finite differences",
     "can": "Derive forward, backward and central differences from Taylor series and find the step h that balances truncation against rounding error"
    },
    {
     "id": "9.2",
     "title": "Romberg scheme for derivatives",
     "can": "Raise the order by extrapolation"
    }
   ]
  },
  {
   "n": 10,
   "title": "Initial value problems of ODEs",
   "topics": [
    {
     "id": "10.1",
     "title": "Problem formulation",
     "can": "State an IVP and when it has a unique solution (Lipschitz)"
    },
    {
     "id": "10.2",
     "title": "Explicit one-step methods",
     "can": "Define local and global discretization error and consistency"
    },
    {
     "id": "10.2.1",
     "title": "Explicit Euler",
     "can": "Implement it and show first-order convergence"
    },
    {
     "id": "10.2.2",
     "title": "Higher-order single-stage methods",
     "can": "Explain Taylor methods and why they need derivatives of f"
    },
    {
     "id": "10.2.3",
     "title": "Heun’s method",
     "can": "Implement this two-stage, second-order method"
    },
    {
     "id": "10.2.4",
     "title": "Runge-Kutta methods",
     "can": "Read a Butcher tableau and implement classical RK4"
    },
    {
     "id": "10.3",
     "title": "Step-size adaptation",
     "can": "Explain why the step size should follow the local error"
    },
    {
     "id": "10.3.1",
     "title": "Richardson extrapolation",
     "can": "Estimate the error from two step sizes"
    },
    {
     "id": "10.3.2",
     "title": "Embedded Runge-Kutta",
     "can": "Estimate the error from two orders sharing stages"
    },
    {
     "id": "10.3.3",
     "title": "Practical implementation",
     "can": "Write the accept/reject and step-update loop"
    },
    {
     "id": "10.4",
     "title": "Implicit methods",
     "can": "Explain why each step needs a (non)linear solve"
    },
    {
     "id": "10.4.1",
     "title": "Implicit trapezoidal method",
     "can": "Implement it with Newton or fixed-point inner iterations"
    },
    {
     "id": "10.4.2",
     "title": "Implicit Runge-Kutta",
     "can": "Read an implicit Butcher tableau"
    },
    {
     "id": "10.5",
     "title": "Multistep methods",
     "can": "Explain reusing past steps"
    },
    {
     "id": "10.5.1",
     "title": "Adams-Bashforth",
     "can": "Derive it from interpolating past f values"
    },
    {
     "id": "10.5.2",
     "title": "Adams-Moulton",
     "can": "State the implicit counterpart"
    },
    {
     "id": "10.5.3",
     "title": "Predictor-corrector",
     "can": "Combine the two"
    },
    {
     "id": "10.6",
     "title": "Systems and higher-order ODEs",
     "can": "Reduce an order-m ODE to a first-order system"
    },
    {
     "id": "10.7",
     "title": "Numerical stability",
     "can": "Use the test equation ẋ = λx, the amplification factor and the stability region"
    },
    {
     "id": "10.7.1–10.7.5",
     "title": "Stability of Euler, Heun and trapezoidal",
     "can": "Draw each stability region for real and complex λ and explain A-stability"
    },
    {
     "id": "10.8",
     "title": "Stiff problems",
     "can": "Recognize stiffness from the eigenvalue spread and choose an implicit method"
    },
    {
     "id": "10.9",
     "title": "Lax equivalence theorem",
     "can": "State consistency + stability ⇔ convergence"
    }
   ]
  },
  {
   "n": 11,
   "title": "Partial differential equations",
   "topics": [
    {
     "id": "11",
     "title": "PDE basics",
     "can": "Tell collocation, Galerkin and spectral methods apart, and elliptic, parabolic and hyperbolic model problems apart"
    },
    {
     "id": "11.1",
     "title": "Method of lines (heat equation)",
     "can": "Discretize space to get an ODE system"
    },
    {
     "id": "11.1.1",
     "title": "Explicit Richardson method",
     "can": "Apply it and state its time-step limit"
    },
    {
     "id": "11.1.2",
     "title": "Crank-Nicolson",
     "can": "Apply it and explain unconditional stability"
    },
    {
     "id": "11.2",
     "title": "Stencil methods (Poisson)",
     "can": "Build the 5-point Laplacian and solve the resulting sparse system"
    },
    {
     "id": "11.3",
     "title": "Method of characteristics (wave equation)",
     "can": "Explain characteristics and the domain of dependence"
    },
    {
     "id": "11.3.1",
     "title": "Numerical approximation",
     "can": "Discretize along characteristics"
    },
    {
     "id": "11.3.2",
     "title": "Numerical domain of dependence",
     "can": "Compare it with the true one"
    },
    {
     "id": "11.3.3",
     "title": "CFL condition",
     "can": "State and apply the Courant-Friedrichs-Lewy condition"
    }
   ]
  }
 ],
 "units": [
  {
   "n": 1,
   "title": "Why can’t the computer get it right?",
   "ref": "1.1–1.4",
   "topics": [
    "1.1",
    "1.2",
    "1.3",
    "1.4"
   ],
   "lab": "floating-point",
   "notebook": null
  },
  {
   "n": 2,
   "title": "How bad can errors get?",
   "ref": "1.5–1.6",
   "topics": [
    "1.5",
    "1.5.1",
    "1.5.2",
    "1.5.3",
    "1.5.4",
    "1.6"
   ],
   "lab": "floating-point",
   "notebook": 1
  },
  {
   "n": 3,
   "title": "Solving one nonlinear equation",
   "ref": "Ch. 4",
   "topics": [
    "4.4",
    "4.2.1",
    "4.2",
    "4.2.2",
    "4.3",
    "4.1",
    "4.2.3"
   ],
   "lab": "roots",
   "notebook": 2
  },
  {
   "n": 4,
   "title": "Many linear equations: direct solvers",
   "ref": "2.1",
   "topics": [
    "2.1",
    "2.1.1"
   ],
   "lab": null,
   "notebook": null
  },
  {
   "n": 5,
   "title": "When n is a million: stationary iterations",
   "ref": "2.2",
   "topics": [
    "2.2",
    "2.2.1",
    "2.2.2",
    "2.2.3",
    "2.2.4"
   ],
   "lab": null,
   "notebook": 3
  },
  {
   "n": 6,
   "title": "Solving by going downhill",
   "ref": "2.3–2.5",
   "topics": [
    "2.3",
    "2.3.1",
    "2.3.2",
    "2.4",
    "2.5"
   ],
   "lab": null,
   "notebook": 4
  },
  {
   "n": 7,
   "title": "Many nonlinear equations",
   "ref": "Ch. 5",
   "topics": [
    "5.1",
    "5.1.1",
    "5.2"
   ],
   "lab": null,
   "notebook": null
  },
  {
   "n": 8,
   "title": "More equations than unknowns: least squares",
   "ref": "Ch. 3",
   "topics": [
    "3.1",
    "3.2",
    "3.3",
    "3.3.1",
    "3.4",
    "3.5"
   ],
   "lab": null,
   "notebook": 5
  },
  {
   "n": 9,
   "title": "Drawing a curve through points",
   "ref": "Ch. 6",
   "topics": [
    "6.1",
    "6.2",
    "6.3",
    "6.4",
    "6.5",
    "6.6.1",
    "6.6.2"
   ],
   "lab": "interpolation",
   "notebook": 6
  },
  {
   "n": 10,
   "title": "When the data repeats: Fourier",
   "ref": "Ch. 7",
   "topics": [
    "7.1",
    "7.2",
    "7.3",
    "7.4"
   ],
   "lab": null,
   "notebook": 7
  },
  {
   "n": 11,
   "title": "Derivatives and integrals from samples",
   "ref": "Ch. 9, then ch. 8",
   "topics": [
    "9.1",
    "9.2",
    "8.1",
    "8.2",
    "8.3",
    "8.4",
    "8.5"
   ],
   "lab": "integration",
   "notebook": 8
  },
  {
   "n": 12,
   "title": "Stepping through time: ODE methods",
   "ref": "10.1–10.6",
   "topics": [
    "10.1",
    "10.2",
    "10.2.1",
    "10.2.2",
    "10.2.3",
    "10.2.4",
    "10.3",
    "10.3.1",
    "10.3.2",
    "10.3.3",
    "10.4",
    "10.4.1",
    "10.4.2",
    "10.5",
    "10.5.1",
    "10.5.2",
    "10.5.3",
    "10.6"
   ],
   "lab": "odes",
   "notebook": 9
  },
  {
   "n": 13,
   "title": "Why did my simulation explode?",
   "ref": "10.7–10.9",
   "topics": [
    "10.7",
    "10.7.1–10.7.5",
    "10.8",
    "10.9"
   ],
   "lab": "odes",
   "notebook": 10
  },
  {
   "n": 14,
   "title": "Space and time together: PDEs",
   "ref": "Ch. 11",
   "topics": [
    "11",
    "11.1",
    "11.1.1",
    "11.1.2",
    "11.2",
    "11.3",
    "11.3.1",
    "11.3.2",
    "11.3.3"
   ],
   "lab": null,
   "notebook": 11
  }
 ],
 "notebooks": [
  {
   "n": 1,
   "title": "Floating point and error propagation",
   "unit": 2,
   "ref": "1.1–1.6",
   "task": "Find ε empirically, fix the cancelling quadratic formula, measure κ of a Hilbert matrix",
   "lab": "floating-point",
   "topics": [
    "1.1",
    "1.2",
    "1.3",
    "1.4",
    "1.5",
    "1.5.1",
    "1.5.2",
    "1.5.3",
    "1.5.4",
    "1.6"
   ]
  },
  {
   "n": 2,
   "title": "Root finding",
   "unit": 3,
   "ref": "4.1–4.4",
   "task": "Bisection, fixed-point, Newton and secant on one function; plot error vs iteration and read off the order",
   "lab": "roots",
   "topics": [
    "4.4",
    "4.2.1",
    "4.2",
    "4.2.2",
    "4.3",
    "4.1",
    "4.2.3"
   ]
  },
  {
   "n": 3,
   "title": "LU, pivoting and stationary iterations",
   "unit": 5,
   "ref": "2.1–2.2.4, 1.5.3",
   "task": "LU with and without pivoting; Jacobi, Gauss-Seidel, SOR on a diagonally dominant matrix; plot ρ(T) vs ω",
   "lab": null,
   "topics": [
    "2.1",
    "2.1.1",
    "2.2",
    "2.2.1",
    "2.2.2",
    "2.2.3",
    "2.2.4",
    "1.5.3"
   ]
  },
  {
   "n": 4,
   "title": "Gradient descent, CG and preconditioning",
   "unit": 6,
   "ref": "2.3–2.5",
   "task": "Compare GD and CG iteration counts on an SPD matrix as κ grows; add a preconditioner",
   "lab": null,
   "topics": [
    "2.3",
    "2.3.1",
    "2.3.2",
    "2.4",
    "2.5"
   ]
  },
  {
   "n": 5,
   "title": "Nonlinear systems and least squares",
   "unit": 8,
   "ref": "5.1–5.2, 3.1–3.5",
   "task": "Newton vs Broyden on a 2D system; fit data by normal equations, QR and SVD; Gauss-Newton fit of an exponential",
   "lab": null,
   "topics": [
    "5.1",
    "5.1.1",
    "5.2",
    "3.1",
    "3.2",
    "3.3",
    "3.3.1",
    "3.4",
    "3.5"
   ]
  },
  {
   "n": 6,
   "title": "Polynomial interpolation and splines",
   "unit": 9,
   "ref": "6.1–6.6.2",
   "task": "Lagrange vs barycentric; Runge’s function with equispaced vs Chebyshev nodes; cubic spline",
   "lab": "interpolation",
   "topics": [
    "6.1",
    "6.2",
    "6.3",
    "6.4",
    "6.5",
    "6.6.1",
    "6.6.2"
   ]
  },
  {
   "n": 7,
   "title": "DFT and FFT",
   "unit": 10,
   "ref": "7.1–7.4",
   "task": "DFT by matrix vs FFT timing; aliasing demo; compress a signal by keeping the largest coefficients",
   "lab": null,
   "topics": [
    "7.1",
    "7.2",
    "7.3",
    "7.4"
   ]
  },
  {
   "n": 8,
   "title": "Differentiation and integration",
   "unit": 11,
   "ref": "9.1–9.2, 8.1–8.5",
   "task": "Error vs h for finite differences (find the optimal h); trapezoid, Simpson, Romberg, Gauss on one integral",
   "lab": "integration",
   "topics": [
    "9.1",
    "9.2",
    "8.1",
    "8.2",
    "8.3",
    "8.4",
    "8.5"
   ]
  },
  {
   "n": 9,
   "title": "ODE solvers",
   "unit": 12,
   "ref": "10.1–10.6",
   "task": "Euler, Heun, RK4 convergence orders; an adaptive embedded RK step; a second-order ODE as a system",
   "lab": "odes",
   "topics": [
    "10.1",
    "10.2",
    "10.2.1",
    "10.2.2",
    "10.2.3",
    "10.2.4",
    "10.3",
    "10.3.1",
    "10.3.2",
    "10.3.3",
    "10.4",
    "10.4.1",
    "10.4.2",
    "10.5",
    "10.5.1",
    "10.5.2",
    "10.5.3",
    "10.6"
   ]
  },
  {
   "n": 10,
   "title": "Stability and stiff problems",
   "unit": 13,
   "ref": "10.7–10.9",
   "task": "Plot stability regions; explicit vs implicit on a stiff system",
   "lab": "odes",
   "topics": [
    "10.7",
    "10.7.1–10.7.5",
    "10.8",
    "10.9"
   ]
  },
  {
   "n": 11,
   "title": "PDEs",
   "unit": 14,
   "ref": "11, 11.1–11.3.3",
   "task": "Heat equation explicit vs Crank-Nicolson; Poisson with the 5-point stencil; wave equation and the CFL limit",
   "lab": null,
   "topics": [
    "11",
    "11.1",
    "11.1.1",
    "11.1.2",
    "11.2",
    "11.3",
    "11.3.1",
    "11.3.2",
    "11.3.3"
   ]
  }
 ],
 "labs": {
  "floating-point": "Floating point lab",
  "roots": "Root finding lab",
  "interpolation": "Interpolation lab",
  "integration": "Integration lab",
  "odes": "ODE lab"
 }
};
