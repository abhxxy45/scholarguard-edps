import pymysql
import re

def get_db_connection():
    return pymysql.connect(
        host='127.0.0.1',
        user='root',
        password='',
        database='edps',
        charset='utf8mb4',
        autocommit=False
    )

def generate_syllabus_for_subject(sub_code, sub_name, category, credits):
    """
    Returns (syllabus_title, syllabus_desc, units)
    where units is a list of dicts:
      {
         'unitNumber': 1..5,
         'unitTitle': '...',
         'description': '...',
         'hours': 10..12,
         'topics': ['Topic 1', 'Topic 2', ...]
      }
    """
    name_clean = sub_name.strip()
    norm = re.sub(r'^[A-Z0-9_]+\s+', '', name_clean).strip().lower()

    # 1. Co-Curricular (Grade based)
    if 'co-curricular' in norm or category == 'Co-Curricular' or credits == 0:
        return (
            f"Detailed syllabus content: {sub_name}",
            "Grade-based co-curricular activity (NSS, NCC, Yoga, Sports, Environmental Initiatives, Green Club). Detailed academic units are not applicable.",
            []
        )

    # 2. Research Project / Dissertation
    if 'project' in norm or 'dissertation' in norm or category == 'Research Project':
        is_stage2 = 'stage-ii' in norm or 'stage ii' in norm or 'stage 2' in norm
        stage_label = "Stage-II" if is_stage2 else "Stage-I"
        units = [
            {
                'unitNumber': 1,
                'unitTitle': f'Problem Identification, Domain Feasibility & Literature Survey ({stage_label})',
                'description': 'Systematic literature review, problem statement definition, existing system analysis, and technological feasibility assessment.',
                'hours': 12,
                'topics': [
                    'Problem domain selection and motivation',
                    'Comprehensive review of academic literature and prior art',
                    'Comparative analysis of existing systems and limitations',
                    'Scope definition, objective formulation, and feasibility study',
                    'Methodology formulation and initial project plan'
                ]
            },
            {
                'unitNumber': 2,
                'unitTitle': 'Requirements Engineering & System Modeling',
                'description': 'Elicitation of functional and non-functional requirements, UML behavioral and structural modeling.',
                'hours': 12,
                'topics': [
                    'Functional and non-functional requirements analysis',
                    'Hardware and software environment specifications',
                    'Use case modeling, actor identification, and use case narratives',
                    'Data flow diagrams (DFD Levels 0, 1, and 2)',
                    'UML class, sequence, activity, and state machine diagrams'
                ]
            },
            {
                'unitNumber': 3,
                'unitTitle': 'System Architecture, Database Design & Technology Selection',
                'description': 'Architectural tier structuring, relational/NoSQL database modeling, API specification, and UI/UX wireframing.',
                'hours': 12,
                'topics': [
                    'Architectural pattern selection (Monolithic, MVC, Microservices)',
                    'Entity-Relationship (ER) modeling and schema normalization (3NF/BCNF)',
                    'Database indexing, constraint definitions, and security policies',
                    'RESTful API interface specification and contract design',
                    'User experience (UX) workflows and responsive interface wireframing'
                ]
            },
            {
                'unitNumber': 4,
                'unitTitle': 'Modular Implementation & Comprehensive Testing',
                'description': 'Module coding, subsystem integration, automated unit testing, security validation, and performance optimization.',
                'hours': 12,
                'topics': [
                    'Source code version control and modular development standards',
                    'Frontend component assembly and backend service integration',
                    'Unit testing, test case authoring, and edge-case verification',
                    'Integration testing and API endpoint validation',
                    'Exception handling, logging, and security verification'
                ]
            },
            {
                'unitNumber': 5,
                'unitTitle': 'Dissertation Documentation, Deployment & Viva Voce Defense',
                'description': 'Academic project dissertation compilation conforming to institutional guidelines, system demonstration, and defense presentation.',
                'hours': 12,
                'topics': [
                    'Dissertation manuscript writing following academic formatting guidelines',
                    'System deployment, configuration management, and hosting verification',
                    'Performance benchmarking, latency profiling, and scalability analysis',
                    'User manual preparation and system administration guidelines',
                    'Project presentation, live technical demonstration, and defense viva voce'
                ]
            }
        ]
        return (f"Detailed syllabus content: {sub_name}", f"Structured academic project dissertation curriculum guidelines for {sub_name}.", units)

    # 3. Subject-specific domain mapping
    def make_units(u1, u2, u3, u4, u5):
        return [
            {'unitNumber': 1, 'unitTitle': u1[0], 'description': u1[1], 'hours': 12, 'topics': u1[2]},
            {'unitNumber': 2, 'unitTitle': u2[0], 'description': u2[1], 'hours': 12, 'topics': u2[2]},
            {'unitNumber': 3, 'unitTitle': u3[0], 'description': u3[1], 'hours': 12, 'topics': u3[2]},
            {'unitNumber': 4, 'unitTitle': u4[0], 'description': u4[1], 'hours': 12, 'topics': u4[2]},
            {'unitNumber': 5, 'unitTitle': u5[0], 'description': u5[1], 'hours': 12, 'topics': u5[2]},
        ]

    # --- C Programming ---
    if 'principles with c' in norm or 'solving with c' in norm or norm == 'programming principles with c' or norm == 'programming logic development':
        units = make_units(
            ("Introduction to C and Programming Fundamentals", "Covers algorithmic foundations, program compilation, C tokens, data types, and standard I/O.", [
                "Programming concepts, algorithms, and flowchart design",
                "C compilation model: Preprocessing, compilation, assembly, and linking",
                "C tokens: Keywords, identifiers, constants, and string literals",
                "Fundamental data types, modifiers, and memory sizes",
                "Standard formatted and unformatted input/output (printf, scanf, getchar, putchar)"
            ]),
            ("Operators, Expressions & Control Structures", "Covers arithmetic, relational, logical, bitwise operators, and structured decision branching.", [
                "Arithmetic, relational, logical, bitwise, assignment, and conditional operators",
                "Operator precedence and associativity hierarchies",
                "Conditional branching: if, if-else, nested if-else, and switch-case statements",
                "Iterative loops: while, do-while, and for loops",
                "Jump control statements: break, continue, goto, and return"
            ]),
            ("Functions & Modular Program Design", "Explores procedural decomposition, parameter passing mechanisms, scope rules, and recursion.", [
                "Function prototypes, definition, and invocation mechanics",
                "Parameter passing: Call by value vs Call by reference",
                "Storage classes: auto, register, static, and extern",
                "Recursive functions and call stack operation",
                "Header files and multi-file program organization"
            ]),
            ("Arrays, Strings & Pointers", "Details contiguous memory arrays, string manipulation functions, and pointer arithmetic.", [
                "One-dimensional and multi-dimensional array memory layouts",
                "Array processing, searching algorithms, and matrix operations",
                "Strings as character arrays and string library functions (string.h)",
                "Pointer declaration, dereferencing, and pointer arithmetic",
                "Pointers and arrays, pointers to pointers, and dynamic memory allocation (malloc, calloc, realloc, free)"
            ]),
            ("Structures, Unions & File Handling", "Covers composite user-defined data structures and persistent disk file input/output.", [
                "Structure declaration, initialization, and dot operator member access",
                "Nested structures and arrays of structures",
                "Unions, memory allocation differences, and bit-fields",
                "File handling streams: fopen, fclose, feof, and file opening modes",
                "Sequential and random access file operations (fprintf, fscanf, fread, fwrite, fseek)"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Comprehensive fundamental programming syllabus in C for {sub_name}.", units)

    # --- Database Management Systems ---
    if 'database' in norm or 'dbms' in norm or 'sql' in norm:
        units = make_units(
            ("Database System Fundamentals & Architecture", "Examines DBMS architecture, data models, schemas, instances, and three-schema architecture.", [
                "Purpose of database systems and file system limitations",
                "Three-schema architecture and data independence (physical and logical)",
                "Database system components and execution pipeline",
                "Data models: Hierarchical, network, relational, and object-oriented",
                "Role of Database Administrators (DBA) and end users"
            ]),
            ("Entity-Relationship (ER) Modeling & Relational Model", "Conceptual modeling with ER diagrams and mathematical relational model foundations.", [
                "Entity types, entity sets, attributes, and key constraints",
                "Relationship types, cardinality ratios, and participation constraints",
                "Enhanced ER (EER) modeling: Specialization, generalization, and categorization",
                "Mapping ER/EER conceptual schemas to relational schemas",
                "Relational constraints: Domain, key, entity integrity, and referential integrity"
            ]),
            ("Relational Algebra & Structured Query Language (SQL)", "Formal query languages, DDL, DML, complex joins, views, and integrity constraints.", [
                "Relational algebra operators: Select, project, union, set difference, Cartesian product, and joins",
                "SQL Data Definition Language (DDL): CREATE, ALTER, DROP, TRUNCATE",
                "SQL Data Manipulation Language (DML): INSERT, UPDATE, DELETE",
                "Complex querying: Aggregate functions, GROUP BY, HAVING, and nested subqueries",
                "Joins (INNER, LEFT, RIGHT, FULL OUTER) and database views"
            ]),
            ("Relational Database Design & Normalization", "Theory of functional dependencies and normalization algorithms to eliminate redundancies.", [
                "Pitfalls in relational database design and update anomalies",
                "Functional dependencies, inference rules, and minimal cover",
                "First Normal Form (1NF) and Second Normal Form (2NF)",
                "Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF)",
                "Multi-valued dependencies and Fourth Normal Form (4NF)"
            ]),
            ("Transaction Management, Concurrency & Security", "ACID transactions, schedule serializability, concurrency locking protocols, and crash recovery.", [
                "Transaction states and ACID properties (Atomicity, Consistency, Isolation, Durability)",
                "Concurrent executions, serializability, and conflict serializability",
                "Lock-based concurrency protocols: Two-Phase Locking (2PL) and deadlock handling",
                "Log-based crash recovery: Write-ahead logging (WAL), checkpoints, and rollbacks",
                "Database security, authorization, GRANT, REVOKE, and SQL injection prevention"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Detailed relational database management systems syllabus for {sub_name}.", units)

    # --- Python Programming ---
    if 'python' in norm:
        units = make_units(
            ("Python Syntax & Data Structures", "Python fundamentals, dynamic typing, control statements, and built-in collection types.", [
                "Python interactive shell, scripts, and PEP 8 style conventions",
                "Variables, dynamic typing, numeric types, and type conversion",
                "Control flow: if-elif-else branching, for loops, and while loops",
                "Lists, tuples, sets, and dictionaries: Operations and comprehensions",
                "String manipulation, slicing, formatting, and regular expressions"
            ]),
            ("Functions, Modules & Exception Handling", "Modular programming, first-class functions, namespaces, packages, and error handling.", [
                "Function definitions, default arguments, *args, and **kwargs",
                "Lambda functions, map, filter, and reduce operations",
                "Variable scope, LEGB rule, and closures",
                "Modules, packages, import mechanisms, and standard library overview",
                "Exception handling: try, except, else, finally, and custom exceptions"
            ]),
            ("Object-Oriented Programming in Python", "Classes, object state, encapsulation, inheritance hierarchies, and magic methods.", [
                "Class declarations, instance variables, and the self parameter",
                "Constructors (__init__) and destructors (__del__)",
                "Encapsulation, property decorators (@property), and access control",
                "Single, multiple, and multi-level inheritance; method resolution order (MRO)",
                "Polymorphism, operator overloading, and special dunder methods"
            ]),
            ("File Operations & Advanced Python Concepts", "Disk I/O, context managers, iterators, generators, and decorators.", [
                "File operations: Text and binary file reading, writing, and seeking",
                "Context managers and the with statement",
                "Iterators, the iterable protocol, and custom iterators",
                "Generators, yield expressions, and memory-efficient streaming",
                "Function decorators and class decorators with parameterized wrappers"
            ]),
            ("Scientific Libraries & Practical Applications", "Data manipulation and scientific computing using NumPy, Pandas, and Matplotlib.", [
                "NumPy arrays: Creation, indexing, broadcasting, and vector operations",
                "Pandas Series and DataFrames: Data ingestion, indexing, and filtering",
                "Data cleaning: Handling missing values, duplicates, and data transformations",
                "Data visualization using Matplotlib and Seaborn",
                "Building modular data processing pipelines and script automation"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Comprehensive Python programming syllabus for {sub_name}.", units)

    # --- Machine Learning ---
    if 'machine learning' in norm:
        units = make_units(
            ("Foundations of Machine Learning & Data Preprocessing", "Introduction to ML paradigms, feature engineering, and data preparation techniques.", [
                "Machine learning taxonomies: Supervised, unsupervised, semi-supervised, and reinforcement",
                "Feature spaces, data types, dimensionality, and the curse of dimensionality",
                "Data preprocessing: Imputation, scaling, normalization, and categorical encoding",
                "Feature selection, extraction, and Principal Component Analysis (PCA)",
                "Dataset splitting: Train, validation, test splits, and k-fold cross-validation"
            ]),
            ("Supervised Learning: Regression Models", "Parametric regression, regularized models, and evaluation metrics.", [
                "Simple linear regression and ordinary least squares (OLS) derivation",
                "Multiple linear regression and polynomial feature expansions",
                "Gradient descent optimization: Batch, stochastic, and mini-batch",
                "Regularization techniques: Ridge (L2), Lasso (L1), and Elastic Net",
                "Evaluation metrics: MSE, RMSE, MAE, R-squared, and adjusted R-squared"
            ]),
            ("Supervised Learning: Classification Algorithms", "Probabilistic and geometric classification algorithms for decision support.", [
                "Logistic regression, odds ratio, and sigmoid activation",
                "K-Nearest Neighbors (KNN) algorithm, distance metrics, and k-value tuning",
                "Decision Trees: ID3, C4.5, CART, entropy, information gain, and Gini impurity",
                "Support Vector Machines (SVM): Hyperplanes, maximum margin, and kernel trick",
                "Classification metrics: Confusion matrix, accuracy, precision, recall, F1-score, ROC-AUC"
            ]),
            ("Ensemble Methods & Unsupervised Learning", "Ensemble bagging and boosting, clustering algorithms, and association mining.", [
                "Ensemble learning principles: Bias-variance tradeoff",
                "Bagging and Random Forests: Feature subsampling and out-of-bag error",
                "Boosting frameworks: AdaBoost, Gradient Boosting, and XGBoost overview",
                "K-Means clustering algorithm, elbow method, and silhouette analysis",
                "Hierarchical clustering (dendrograms) and DBSCAN density clustering"
            ]),
            ("Model Evaluation, Validation & MLOps Deployment", "Hyperparameter tuning, pipeline orchestration, model persistence, and deployment.", [
                "Hyperparameter optimization: Grid search, random search, and Bayesian tuning",
                "Scikit-Learn Pipeline and ColumnTransformer construction",
                "Model serialization: Joblib, Pickle, and ONNX formats",
                "Model serving via REST APIs (FastAPI / Flask microservices)",
                "Monitoring data drift, model decay, fairness, and explainable AI (SHAP/LIME)"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Detailed machine learning syllabus for {sub_name}.", units)

    # --- Artificial Intelligence ---
    if 'artificial intelligence' in norm or norm == 'ai' or 'basics of artificial intelligence' in norm:
        units = make_units(
            ("Introduction to Artificial Intelligence & Agents", "History, definitions, intelligent agents, and environment classification.", [
                "Definition of AI, Turing test, historical milestones, and AI ethics",
                "Rational agents: PEAS (Performance, Environment, Actuators, Sensors) framework",
                "Agent architectures: Simple reflex, model-based, goal-based, and utility-based",
                "Environment characteristics: Deterministic vs stochastic, static vs dynamic, episodic vs sequential",
                "Applications of AI in academia, autonomous systems, and healthcare"
            ]),
            ("Problem Solving & Search Algorithms", "Uninformed, informed heuristic search strategies, and adversarial games.", [
                "Formulating problems as state space search graphs",
                "Uninformed search: Breadth-First Search (BFS), Depth-First Search (DFS), and Uniform Cost Search",
                "Informed heuristic search: Greedy Best-First Search and A* algorithm with admissibility",
                "Heuristic function design and optimality proofs",
                "Adversarial search: Minimax algorithm and Alpha-Beta pruning in game trees"
            ]),
            ("Knowledge Representation & Automated Reasoning", "Logic frameworks, semantic networks, and inference engines.", [
                "Propositional logic: Syntax, semantics, truth tables, and equivalence",
                "First-Order Predicate Logic (FOL): Quantifiers, predicates, and unification",
                "Inference rules: Forward chaining, backward chaining, and resolution refutation",
                "Ontologies, semantic networks, conceptual graphs, and frames",
                "Handling uncertainty: Probabilistic reasoning and Bayesian networks"
            ]),
            ("Planning & Constraint Satisfaction Problems (CSP)", "Planning representations and constraint satisfaction techniques.", [
                "Constraint Satisfaction Problems: Formal definition and constraint graph",
                "Backtracking search for CSPs, forward checking, and arc consistency (AC-3)",
                "Classical planning: STRIPS and PDDL representations",
                "State-space planning: Forward state-space search and backward search",
                "Hierarchical task network (HTN) planning overview"
            ]),
            ("Natural Language Processing & Emerging AI Trends", "Language processing, computer vision overview, and modern generative AI.", [
                "Natural Language Processing pipeline: Tokenization, POS tagging, and parsing",
                "Sentiment analysis, text classification, and word embeddings (Word2Vec)",
                "Introduction to computer vision and perceptual systems",
                "Expert systems: Knowledge base, inference engine, and rule-based architectures",
                "Overview of transformer models, generative AI, and institutional ethical considerations"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Comprehensive artificial intelligence syllabus for {sub_name}.", units)

    # --- Deep Learning ---
    if 'deep learning' in norm:
        units = make_units(
            ("Neural Network Fundamentals & Perceptrons", "Biological inspiration, artificial perceptrons, and feedforward architectures.", [
                "Biological vs Artificial neural networks",
                "The Perceptron model: Linear decision boundary and activation functions",
                "Multi-Layer Perceptrons (MLP) architecture and universal approximation theorem",
                "Activation functions: Sigmoid, Tanh, ReLU, Leaky ReLU, and Softmax",
                "Forward propagation and vector notation"
            ]),
            ("Backpropagation & Optimization Algorithms", "Mathematical gradient descent, loss functions, and optimization techniques.", [
                "Loss and cost functions: Mean squared error, binary and categorical cross-entropy",
                "Backpropagation algorithm derivation using the mathematical chain rule",
                "Vanishing and exploding gradient phenomena and mitigation strategies",
                "Optimization algorithms: Momentum, RMSProp, and Adam optimizer",
                "Regularization: Dropout, L1/L2 weight decay, and batch normalization"
            ]),
            ("Convolutional Neural Networks (CNN)", "Image feature extraction, pooling, and state-of-the-art vision architectures.", [
                "Convolution operation, kernel filters, stride, and padding (valid vs same)",
                "Pooling layers: Max pooling, average pooling, and feature map dimensions",
                "CNN architectural design: Stacking conv, pool, and fully connected layers",
                "Landmark CNN architectures: LeNet-5, AlexNet, VGGNet, and ResNet skip connections",
                "Transfer learning, fine-tuning pretrained models, and image augmentation"
            ]),
            ("Recurrent Neural Networks (RNN) & Sequence Models", "Temporal sequence processing, recurrent memory cells, and attention.", [
                "Recurrent neural network cell architecture and backpropagation through time (BPTT)",
                "Long Short-Term Memory (LSTM) networks: Forget, input, and output gates",
                "Gated Recurrent Units (GRU) architecture and parameter efficiency",
                "Sequence-to-sequence modeling, encoder-decoder frameworks",
                "Introduction to the Attention mechanism and Transformer architecture basics"
            ]),
            ("Deep Generative Models & Production Deployment", "Autoencoders, GANs, model quantization, and practical edge inference.", [
                "Autoencoders and Variational Autoencoders (VAE) for dimensionality reduction",
                "Generative Adversarial Networks (GAN): Generator, discriminator, and minimax objective",
                "Deep learning frameworks: PyTorch and TensorFlow / Keras workflows",
                "Model compression: Pruning, quantization, and ONNX runtime optimization",
                "Hardware accelerators (GPUs, TPUs) and cloud deployment pipelines"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Detailed deep learning syllabus for {sub_name}.", units)

    # --- Data Science / Analytics / Big Data ---
    if 'data science' in norm or 'sampling' in norm or 'data warehousing' in norm or 'eda' in norm or 'big data' in norm or 'business intelligence' in norm:
        units = make_units(
            ("Data Science Lifecycle & Statistical Foundations", "Data science problem formulation, collection, and descriptive statistical metrics.", [
                "Data science lifecycle: Problem formulation, collection, preparation, modeling, and communication",
                "Measures of central tendency: Mean, median, mode, and robust statistics",
                "Measures of dispersion: Variance, standard deviation, interquartile range (IQR)",
                "Probability distributions: Normal, binomial, Poisson, and exponential distributions",
                "Sampling distributions, standard error, and the Central Limit Theorem"
            ]),
            ("Exploratory Data Analysis (EDA) & Data Wrangling", "Data cleaning, transformation, outlier detection, and multidimensional visualization.", [
                "Data wrangling: Missing value imputation, noise filtering, and deduplication",
                "Outlier detection using Tukey boxplots, z-scores, and isolation forests",
                "Feature transformations: Logarithmic, Box-Cox, binning, and standard scaling",
                "Bivariate and multivariate correlation analysis (Pearson, Spearman)",
                "Visual analytics: Heatmaps, pair plots, violin plots, and interactive dashboards"
            ]),
            ("Statistical Inference & Hypothesis Testing", "Parametric and non-parametric statistical hypothesis testing frameworks.", [
                "Formulation of null (H0) and alternative (H1) hypotheses",
                "Type I and Type II errors, significance level (alpha), and p-value interpretation",
                "One-sample, two-sample, and paired t-tests",
                "Analysis of Variance (ANOVA): One-way and two-way ANOVA with F-test",
                "Non-parametric tests: Chi-Square goodness-of-fit and independence tests"
            ]),
            ("Big Data Technologies & Distributed Computing", "Storage architectures, distributed processing, Hadoop, and MapReduce paradigms.", [
                "Big data dimensions: Volume, velocity, variety, veracity, and value",
                "Hadoop ecosystem architecture: HDFS, YARN, and NameNode/DataNode mechanics",
                "MapReduce programming paradigm: Mapper, reducer, shuffle, and sort phases",
                "Apache Spark architecture: Resilient Distributed Datasets (RDD) and DataFrames",
                "NoSQL storage paradigms: Document (MongoDB), Key-Value, Columnar, and Graph"
            ]),
            ("Data Governance, Ethics & Analytics Storytelling", "Data privacy legislation, ethical analytics, and executive dashboard communication.", [
                "Data governance, lineage, cataloging, and metadata management",
                "Data privacy laws: GDPR, CCPA, and Indian Digital Personal Data Protection Act",
                "Ethical considerations in automated algorithms and bias mitigation",
                "Business intelligence reporting tools (PowerBI / Tableau / Looker)",
                "Executive storytelling: Translating data metrics into actionable institutional decisions"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Comprehensive data science and analytical modeling syllabus for {sub_name}.", units)

    # --- Computer Networks & Security ---
    if 'network' in norm or 'security' in norm or 'ethical hacking' in norm:
        units = make_units(
            ("Network Architectures, Models & Physical Layer", "Reference models, transmission media, and signal encoding fundamentals.", [
                "Network topologies, categories (LAN, MAN, WAN), and performance metrics",
                "OSI 7-layer reference model vs TCP/IP protocol suite",
                "Transmission media: Guided (Twisted pair, coaxial, fiber optic) and unguided wireless",
                "Physical layer encoding, modulation, bandwidth, and Nyquist/Shannon channel capacity",
                "Switching techniques: Circuit switching, packet switching, and virtual circuits"
            ]),
            ("Data Link Layer & Local Area Network Technologies", "Framing, error detection/correction, flow control, and Ethernet standards.", [
                "Data link layer design issues: Framing and byte/bit stuffing",
                "Error detection and correction: Parity, checksums, and Cyclic Redundancy Checks (CRC)",
                "Flow control protocols: Stop-and-wait, Go-Back-N, and Selective Repeat ARQ",
                "Medium Access Control (MAC): ALOHA, CSMA/CD, and CSMA/CA",
                "Ethernet standards (IEEE 802.3), MAC addressing, switches, and VLANs"
            ]),
            ("Network Layer, IP Addressing & Routing Protocols", "Logical addressing, subnetting, IPv4/IPv6, and routing algorithms.", [
                "Network layer design: Datagram networks and connectionless service",
                "IPv4 addressing, address classes, subnetting, CIDR notation, and supernetting",
                "IPv6 architecture, header format, and IPv4 to IPv6 transition strategies",
                "Routing algorithms: Distance Vector Routing (RIP) and Link State Routing (OSPF)",
                "Internet control protocols: ICMP, ARP, RARP, DHCP, and NAT"
            ]),
            ("Transport Layer & Application Protocols", "Process-to-process delivery, TCP reliability, congestion control, and application services.", [
                "Transport layer responsibilities: Multiplexing, demultiplexing, and port numbers",
                "User Datagram Protocol (UDP): Connectionless operation and use cases",
                "Transmission Control Protocol (TCP): Three-way handshake, state transitions, and connection termination",
                "TCP reliability: Sliding window, flow control, and congestion control (Tahoe, Reno)",
                "Application layer protocols: DNS, HTTP/HTTPS, FTP, SMTP, and Telnet/SSH"
            ]),
            ("Network Security, Cryptography & Threat Mitigation", "Security principles, encryption algorithms, authentication, and firewalls.", [
                "Security triad (Confidentiality, Integrity, Availability) and threat vectors",
                "Symmetric cryptography: DES, AES, and block cipher operational modes",
                "Asymmetric cryptography: RSA algorithm, public/private keys, and digital signatures",
                "Cryptographic hash functions: SHA-256 and Message Authentication Codes (MAC)",
                "Network defense: Firewalls (packet filtering, stateful), IDS/IPS, VPN, and SSL/TLS"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Comprehensive computer networking and security syllabus for {sub_name}.", units)

    # --- Operating Systems ---
    if 'operating system' in norm:
        units = make_units(
            ("Operating System Structures & Kernel Services", "OS roles, kernel architectures, system calls, and boot process.", [
                "Operating system definitions, goals, and historical evolution",
                "System architectures: Monolithic kernels, microkernels, and hybrid designs",
                "System calls: Process control, file management, device management, and information maintenance",
                "Operating system structure, dual-mode operation (User mode vs Kernel mode)",
                "System boot process (BIOS/UEFI, bootloader, kernel initialization)"
            ]),
            ("Process Management & CPU Scheduling", "Processes, threads, IPC, and CPU scheduling algorithms.", [
                "Process concept: Process Control Block (PCB), process states, and state transitions",
                "Threads: Kernel-level vs User-level threads, multithreading models",
                "Inter-Process Communication (IPC): Shared memory, message passing, and pipes",
                "CPU scheduling criteria: Turnaround time, waiting time, response time, and throughput",
                "Scheduling algorithms: FCFS, SJF, Priority, Round Robin, and Multi-Level Feedback Queues"
            ]),
            ("Process Synchronization & Deadlocks", "Critical section problem, semaphores, mutexes, and deadlock handling.", [
                "The critical-section problem and Peterson's algorithm solution",
                "Hardware synchronization support: Test-and-set and compare-and-swap instructions",
                "Semaphores (counting and binary) and Mutex locks",
                "Classical synchronization problems: Producer-Consumer, Dining Philosophers, Readers-Writers",
                "Deadlocks: Necessary conditions, resource allocation graphs, avoidance (Banker's algorithm), and detection/recovery"
            ]),
            ("Memory Management & Virtual Memory", "Contiguous allocation, paging, segmentation, and demand paging.", [
                "Memory hierarchy, address binding, logical vs physical addresses, and MMU operation",
                "Contiguous memory allocation: First-fit, best-fit, and worst-fit allocation",
                "Paging: Page tables, Translation Lookaside Buffers (TLB), and multi-level paging",
                "Segmentation: Segment tables, logical address mapping, and protection",
                "Virtual memory: Demand paging, page fault handling, and page replacement algorithms (FIFO, LRU, Optimal)"
            ]),
            ("Storage Management & File Systems", "File system interfaces, directory structures, disk scheduling, and I/O management.", [
                "File concepts, access methods (sequential, direct), and file attributes",
                "Directory structures: Single-level, two-level, hierarchical, and acyclic graphs",
                "File system implementation: Allocation methods (contiguous, linked, indexed)",
                "Free space management: Bitmaps, linked lists, and grouping",
                "Disk scheduling algorithms: FCFS, SSTF, SCAN, C-SCAN, and LOOK"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Detailed operating systems syllabus for {sub_name}.", units)

    # --- Data Structures & Algorithms ---
    if 'data structure' in norm or 'data structures' in norm:
        units = make_units(
            ("Foundations of Data Structures & Complexity Analysis", "Abstract Data Types (ADT), algorithm efficiency, and asymptotic notations.", [
                "Abstract Data Types (ADT) concept and classification of data structures",
                "Algorithm analysis: Space complexity and time complexity",
                "Asymptotic notations: Big O, Big Omega, and Big Theta notations",
                "Static vs Dynamic memory representation",
                "Arrays as linear structures, sparse matrices, and polynomial representations"
            ]),
            ("Linear Data Structures: Stacks & Queues", "LIFO and FIFO linear structures, implementations, and classical applications.", [
                "Stack ADT: Array and pointer representations, push, pop, and peek operations",
                "Stack applications: Infix to postfix conversion and postfix expression evaluation",
                "Recursion implementation using runtime activation call stacks",
                "Queue ADT: Linear queue operations, enqueue, dequeue, and boundary overflow",
                "Circular queues, double-ended queues (deque), and priority queues"
            ]),
            ("Linked Lists", "Singly, doubly, and circular linked lists with pointer manipulation algorithms.", [
                "Singly linked list: Node structure, traversal, insertion, and deletion algorithms",
                "Doubly linked lists: Bidirectional pointers, operations, and trade-offs",
                "Circular singly and circular doubly linked lists",
                "Linked list applications: Polynomial addition and dynamic memory representation",
                "Comparison of array-based vs linked-list implementations"
            ]),
            ("Non-Linear Data Structures: Trees & Binary Search Trees", "Hierarchical tree terminology, binary trees, traversals, and balanced trees.", [
                "Tree terminology: Root, parent, child, leaf, degree, depth, and height",
                "Binary trees: Full, complete, perfect binary trees, and array/linked representation",
                "Binary tree traversals: Pre-order, in-order, post-order, and level-order",
                "Binary Search Trees (BST): Insertion, searching, and deletion algorithms",
                "Balanced search trees: Introduction to AVL trees, balance factors, and tree rotations"
            ]),
            ("Graphs, Searching & Sorting Algorithms", "Graph representations, pathfinding algorithms, and internal sorting methods.", [
                "Graph representations: Adjacency matrix, adjacency list, and edge list",
                "Graph traversals: Breadth-First Search (BFS) and Depth-First Search (DFS)",
                "Minimum Spanning Tree (MST): Prim's and Kruskal's greedy algorithms",
                "Shortest path algorithms: Dijkstra's single-source shortest path",
                "Sorting and searching: Bubble sort, insertion sort, selection sort, quicksort, mergesort, and binary search"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Rigorous data structures and algorithms syllabus for {sub_name}.", units)

    # --- Software Engineering & STQA ---
    if 'software engineering' in norm or 'stqa' in norm or 'software testing' in norm or 'software project management' in norm:
        units = make_units(
            ("Software Process Models & Agile Methodologies", "Lifecycle models, iterative paradigms, and Agile Scrum workflows.", [
                "The software crisis, engineering discipline, and software attributes",
                "Classical process models: Waterfall, incremental, and spiral models",
                "Agile principles, Agile Manifesto, and Scrum framework (Sprints, Standups, Retrospectives)",
                "Extreme Programming (XP), Kanban, and DevOps continuous delivery overview",
                "Selecting appropriate software process models for project domains"
            ]),
            ("Requirements Engineering & System Modeling", "Elicitation, SRS documentation, UML behavioral and architectural modeling.", [
                "Requirements elicitation techniques: Interviews, surveys, and domain observation",
                "Software Requirements Specification (SRS) standards (IEEE 830)",
                "Functional and non-functional requirements categorization",
                "Use case modeling, use case specifications, and boundary classes",
                "Object-oriented analysis: Class diagrams, sequence diagrams, and activity diagrams"
            ]),
            ("Software Design Architectures & Design Patterns", "Architectural styles, modularity, coupling, cohesion, and GoF patterns.", [
                "Design principles: Abstraction, modularity, information hiding, and refinement",
                "Architectural styles: Layered, client-server, microservices, and pipe-filter",
                "Module coupling and module cohesion evaluation",
                "Object-oriented design principles: SOLID principles overview",
                "GoF design patterns: Creational (Singleton, Factory), Structural (Adapter), Behavioral (Observer)"
            ]),
            ("Software Testing Strategies & Methodologies", "Verification, validation, white-box, black-box, and automated testing.", [
                "Software verification vs software validation definitions",
                "Black-box testing: Equivalence partitioning, Boundary Value Analysis (BVA), decision tables",
                "White-box testing: Basis path testing, cyclomatic complexity, control flow graphs, branch coverage",
                "Testing levels: Unit testing, integration testing (top-down, bottom-up), system testing, and acceptance testing",
                "Automated testing frameworks (JUnit / Selenium) and test-driven development (TDD)"
            ]),
            ("Software Quality Assurance, Metrics & Maintenance", "Quality standards, estimation models, risk management, and maintenance.", [
                "Software quality attributes (ISO/IEC 25010) and CMMI maturity levels",
                "Software project estimation: COCOMO model and Function Point Analysis (FPA)",
                "Risk management: Risk identification, assessment, mitigation, and monitoring",
                "Software maintenance categories: Corrective, adaptive, perfective, and preventive",
                "Software configuration management, code reviews, and technical debt tracking"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Detailed software engineering and quality assurance syllabus for {sub_name}.", units)

    # --- Web Development / Web Applications ---
    if 'web' in norm:
        units = make_units(
            ("Web Architecture, HTML5 & Modern Semantic Structure", "Client-server architecture, HTTP protocol, HTML5 semantics, and forms.", [
                "Web architecture: Client-tier, application-tier, and database-tier interaction",
                "HTTP/HTTPS request-response lifecycle, headers, and status codes",
                "HTML5 semantic markup: header, nav, main, article, section, footer",
                "HTML5 web forms: Advanced input types, validation attributes, and accessibility",
                "Audio, video, canvas elements, and responsive viewport configuration"
            ]),
            ("CSS3 Styling, Flexbox, Grid & Responsive Design", "Modern styling, CSS box model, responsive layouts, and transitions.", [
                "CSS box model: Margin, border, padding, and content dimensions",
                "CSS positioning schemes: Static, relative, absolute, fixed, and sticky",
                "CSS Flexbox: Container and item properties, cross-axis and main-axis alignment",
                "CSS Grid: Template columns, rows, areas, and auto-placement algorithms",
                "Responsive media queries, fluid typography, transitions, and subtle animations"
            ]),
            ("Client-Side JavaScript & DOM Manipulation", "Modern ES6+ JavaScript, event handling, and browser document object model.", [
                "JavaScript variables (let, const), data types, scope, and closures",
                "ES6+ syntax: Arrow functions, destructuring, template literals, and modules",
                "DOM manipulation: Selecting, modifying, creating, and removing elements",
                "Event handling: Event bubbling, event capturing, and event delegation",
                "Browser APIs: LocalStorage, SessionStorage, and Fetch API for asynchronous communication"
            ]),
            ("Server-Side Web Development & RESTful APIs", "Server architecture, routing, middleware, and stateless API design.", [
                "Server-side execution environments (Node.js / Express or Spring Boot MVC)",
                "Routing mechanisms, HTTP verbs (GET, POST, PUT, DELETE), and request parameters",
                "Middleware architectures: Authentication, request logging, and error handling",
                "REST architectural constraints and stateless API endpoint modeling",
                "JSON serialization, request payload validation, and CORS policies"
            ]),
            ("Web Security, Performance & Deployment", "Web vulnerabilities, authentication tokens, asset optimization, and cloud deployment.", [
                "Web security vulnerabilities: Cross-Site Scripting (XSS) and prevention",
                "Cross-Site Request Forgery (CSRF) mitigation and CORS headers",
                "Authentication strategies: Session cookies vs JSON Web Tokens (JWT)",
                "Web performance optimization: Asset minification, caching, and lazy loading",
                "Application build tooling (Vite/Webpack) and production cloud hosting"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Complete web engineering syllabus for {sub_name}.", units)

    # --- Mathematics / Numerical Methods / Linear Algebra / Calculus ---
    if 'mathematics' in norm or 'numerical' in norm or 'linear algebra' in norm or 'calculus' in norm:
        units = make_units(
            ("Linear Equations & Numerical Solutions", "Root-finding algorithms, algebraic systems, and error propagation.", [
                "Sources of numerical error: Round-off, truncation, and absolute/relative errors",
                "Roots of non-linear equations: Bisection method and false position method",
                "Newton-Raphson method derivation, convergence order, and limitations",
                "Direct linear system solvers: Gauss elimination and Gauss-Jordan elimination",
                "Iterative linear solvers: Jacobi method and Gauss-Seidel iteration"
            ]),
            ("Interpolation & Approximation Theory", "Finite differences, polynomial interpolation, and curve fitting.", [
                "Finite difference operators: Forward, backward, and central differences",
                "Newton's forward and backward interpolation polynomials",
                "Lagrange's interpolation formula for unequally spaced data points",
                "Newton's divided difference interpolation polynomial",
                "Method of least squares: Linear and polynomial curve fitting"
            ]),
            ("Numerical Differentiation & Integration", "Numerical derivatives and numerical quadrature integration techniques.", [
                "Numerical differentiation formulas using forward and backward differences",
                "Newton-Cotes quadrature formulas overview",
                "Trapezoidal rule derivation, geometric interpretation, and error bound",
                "Simpson's 1/3rd rule and Simpson's 3/8th rule algorithms",
                "Gaussian quadrature formulas and numerical double integration"
            ]),
            ("Ordinary Differential Equations & Initial Value Problems", "Single-step and multi-step ODE numerical approximation techniques.", [
                "Initial value problems and Picard's successive approximations",
                "Euler's method and Modified Euler's (Heun's) method",
                "Runge-Kutta second-order (RK2) and fourth-order (RK4) methods",
                "Predictor-corrector methods: Milne's and Adams-Bashforth algorithms",
                "Stability analysis and step-size error control"
            ]),
            ("Matrices, Vector Spaces & Eigenvalues", "Vector space theory, orthogonality, matrix decomposition, and eigenvalues.", [
                "Vector spaces, linear combinations, linear independence, and basis",
                "Linear transformations, matrix representations, and kernel/image spaces",
                "Eigenvalues, eigenvectors, and characteristic polynomials",
                "Cayley-Hamilton theorem and matrix diagonalization",
                "Singular Value Decomposition (SVD) and computational applications"
            ])
        )
        return (f"Detailed syllabus content: {sub_name}", f"Rigorous mathematical and numerical computing syllabus for {sub_name}.", units)

    # --- Default Robust Academic Fallback for remaining courses ---
    units = make_units(
        (f"Foundations of {sub_name}", f"Fundamental principles, conceptual foundations, and terminology of {sub_name}.", [
            f"Introduction and scope of {sub_name}",
            "Core theoretical principles and historical evolution",
            "Key definitions, standards, and institutional frameworks",
            "Functional architecture and primary conceptual models",
            "Industry applications and domain relevance"
        ]),
        (f"Core Concepts & Architectural Principles of {sub_name}", f"Detailed study of core structural components and methodological approaches in {sub_name}.", [
            "Detailed architectural and theoretical design models",
            "Component interactions, input parameters, and output specifications",
            "Procedural algorithms and operational workflows",
            "Analytical methodologies and formal problem formulation",
            "Comparative analysis of alternative design strategies"
        ]),
        (f"Advanced Methodologies & Techniques in {sub_name}", f"In-depth investigation of advanced mechanisms, frameworks, and practical methods.", [
            "Advanced technical specifications and modern paradigms",
            "Implementation frameworks and tooling environments",
            "Performance optimization strategies and efficiency metrics",
            "Integration with complementary technological systems",
            "Robustness, reliability, and edge-case handling"
        ]),
        (f"Analysis, Implementation & Practical Applications", f"Practical execution, problem-solving, case studies, and verification in {sub_name}.", [
            "Applied case studies and real-world system implementations",
            "Empirical evaluation and benchmarking methodologies",
            "Diagnostics, troubleshooting, and error isolation",
            "Security, validation, and verification protocols",
            "Industry standard best practices and coding/operational standards"
        ]),
        (f"Contemporary Trends, Security & Emerging Horizons", f"State-of-the-art developments, compliance guidelines, and future directions.", [
            "Recent advancements and emerging research trajectories",
            "Regulatory compliance, data integrity, and ethical considerations",
            "Scalability, cloud enablement, and distributed deployments",
            "System audit, monitoring, and continuous improvement",
            "Capstone synthesis and multi-disciplinary project integrations"
        ])
    )
    return (f"Detailed syllabus content: {sub_name}", f"Detailed academic syllabus curriculum for {sub_name}.", units)

def populate_all_syllabuses():
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute('''
        SELECT s.id, s.subject_code, s.subject_name, s.category, s.credits,
               sem.id as semester_id, sem.semester_number,
               c.id as course_id, c.course_code, c.course_name
        FROM subjects s
        JOIN semesters sem ON s.semester_id = sem.id
        JOIN courses c ON sem.course_id = c.id
        ORDER BY c.id, sem.semester_number, s.id
    ''')
    all_subjects = cur.fetchall()
    print(f"Total subjects to populate: {len(all_subjects)}")

    inserted_syllabuses = 0
    updated_syllabuses = 0
    inserted_units = 0
    inserted_topics = 0

    for sub in all_subjects:
        sub_id, code, name, cat, cr, sem_id, sem_num, c_id, c_code, c_name = sub

        title, desc, units = generate_syllabus_for_subject(code, name, cat, cr)

        # Check if syllabus already exists for this subject
        cur.execute("SELECT id FROM syllabuses WHERE subject_id = %s", (sub_id,))
        existing = cur.fetchone()

        if existing:
            syl_id = existing[0]
            # Update title and description
            cur.execute("""
                UPDATE syllabuses 
                SET title = %s, description = %s, updated_at = NOW() 
                WHERE id = %s
            """, (title, desc, syl_id))
            updated_syllabuses += 1
        else:
            cur.execute("""
                INSERT INTO syllabuses (subject_id, semester_id, course_id, title, description, academic_year, version, status, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, '2026-2027', '1.0', 'ACTIVE', NOW(), NOW())
            """, (sub_id, sem_id, c_id, title, desc))
            syl_id = cur.lastrowid
            inserted_syllabuses += 1

        # Delete existing units/topics for clean idempotent rebuild
        cur.execute("SELECT id FROM syllabus_units WHERE syllabus_id = %s", (syl_id,))
        existing_unit_ids = [r[0] for r in cur.fetchall()]
        if existing_unit_ids:
            cur.execute(f"DELETE FROM syllabus_topics WHERE unit_id IN ({','.join(['%s']*len(existing_unit_ids))})", existing_unit_ids)
            cur.execute("DELETE FROM syllabus_units WHERE syllabus_id = %s", (syl_id,))

        # Insert units and topics
        for u in units:
            cur.execute("""
                INSERT INTO syllabus_units (syllabus_id, unit_number, unit_title, description, hours, display_order, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, NOW(), NOW())
            """, (syl_id, u['unitNumber'], u['unitTitle'], u['description'], u['hours'], u['unitNumber']))
            unit_id = cur.lastrowid
            inserted_units += 1

            for t_idx, topic in enumerate(u['topics'], start=1):
                cur.execute("""
                    INSERT INTO syllabus_topics (unit_id, topic_title, description, display_order, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, NOW(), NOW())
                """, (unit_id, topic, f"Detailed academic topic coverage for {topic}", t_idx))
                inserted_topics += 1

    conn.commit()
    conn.close()

    print("\n============================================================")
    print("SYLLABUS POPULATION COMPLETE:")
    print(f"  Inserted Syllabuses: {inserted_syllabuses}")
    print(f"  Updated Syllabuses: {updated_syllabuses}")
    print(f"  Total Units Inserted: {inserted_units}")
    print(f"  Total Topics Inserted: {inserted_topics}")
    print("============================================================")

if __name__ == '__main__':
    populate_all_syllabuses()
