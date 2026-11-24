import os

def create_valid_pdf(filename, title, subject_code, subject_name, pages_data):
    """
    Creates a 100% compliant multi-page PDF 1.4 document with proper Catalog,
    Pages, Font, Contents streams, and xref table.
    """
    objects = []
    
    def add_object(content):
        objects.append(content)
        return len(objects) # 1-indexed object number

    # We will reserve obj 1 for Catalog, obj 2 for Pages
    # Objects placeholder
    obj1_idx = 1
    obj2_idx = 2
    obj4_font = 4

    num_pages = len(pages_data)
    page_obj_ids = []
    content_obj_ids = []

    # Calculate object IDs:
    # 1: Catalog
    # 2: Pages
    # 3: Font F1 (Helvetica)
    # 4: Font F2 (Helvetica-Bold)
    # For each page:
    # Page obj, Content obj

    font1_id = 3
    font2_id = 4
    
    current_id = 5
    for i in range(num_pages):
        page_obj_ids.append(current_id)
        content_obj_ids.append(current_id + 1)
        current_id += 2

    # 1: Catalog
    catalog_str = f"1 0 obj\n<< /Type /Catalog /Pages {obj2_idx} 0 R >>\nendobj\n"
    
    # 2: Pages
    kids_str = " ".join([f"{pid} 0 R" for pid in page_obj_ids])
    pages_str = f"2 0 obj\n<< /Type /Pages /Kids [{kids_str}] /Count {num_pages} >>\nendobj\n"

    # 3: Font F1
    font1_str = "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    # 4: Font F2
    font2_str = "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"

    all_objs = [catalog_str, pages_str, font1_str, font2_str]

    for i in range(num_pages):
        p_id = page_obj_ids[i]
        c_id = content_obj_ids[i]
        page_data = pages_data[i]

        # Build stream commands
        stream_cmds = []
        # Header bar
        stream_cmds.append("0.09 0.29 0.23 rg") # Forest green
        stream_cmds.append("0 800 595 42 re f")
        stream_cmds.append("1 1 1 rg") # White
        stream_cmds.append("BT /F2 14 Tf 40 815 Td (EDPS ACADEMIC COURSE NOTES - " + subject_code + ") Tj ET")
        
        # Sub-header
        stream_cmds.append("0.15 0.15 0.15 rg") # Dark text
        stream_cmds.append(f"BT /F2 18 Tf 40 760 Td ({title}) Tj ET")
        stream_cmds.append(f"BT /F1 11 Tf 40 740 Td (Subject: {subject_name} | Program: B.Sc. Curriculum) Tj ET")
        stream_cmds.append(f"BT /F1 10 Tf 40 725 Td (Authorized Academic Lecture Notes - Page {i+1} of {num_pages}) Tj ET")
        
        # Divider line
        stream_cmds.append("0.85 0.85 0.85 RG 1.5 w 40 710 m 555 710 l S")

        # Page body lines
        y = 680
        for line in page_data:
            if line.startswith("## "):
                stream_cmds.append("0.09 0.29 0.23 rg")
                stream_cmds.append(f"BT /F2 13 Tf 40 {y} Td ({line[3:]}) Tj ET")
                y -= 22
            elif line.startswith("# "):
                stream_cmds.append("0.72 0.29 0.29 rg") # Terracotta
                stream_cmds.append(f"BT /F2 15 Tf 40 {y} Td ({line[2:]}) Tj ET")
                y -= 25
            elif line.startswith("- "):
                stream_cmds.append("0.2 0.2 0.2 rg")
                stream_cmds.append(f"BT /F1 10 Tf 55 {y} Td (\\267 {line[2:]}) Tj ET")
                y -= 16
            elif line.startswith("    "):
                # Code / Monospace look
                stream_cmds.append("0.96 0.96 0.94 rg") # Code bg
                stream_cmds.append(f"50 {y-3} 495 15 re f")
                stream_cmds.append("0.1 0.1 0.1 rg")
                stream_cmds.append(f"BT /F1 9 Tf 55 {y} Td ({line.strip()}) Tj ET")
                y -= 16
            else:
                stream_cmds.append("0.25 0.25 0.25 rg")
                stream_cmds.append(f"BT /F1 10 Tf 40 {y} Td ({line}) Tj ET")
                y -= 16

        # Footer
        stream_cmds.append("0.85 0.85 0.85 RG 1 w 40 45 m 555 45 l S")
        stream_cmds.append("0.5 0.5 0.5 rg")
        stream_cmds.append("BT /F1 8 Tf 40 32 Td (Early Dropout Prediction System \\(EDPS\\) - Academic Course Notes Repository) Tj ET")
        stream_cmds.append(f"BT /F2 8 Tf 500 32 Td (Page {i+1} of {num_pages}) Tj ET")

        stream_body = "\n".join(stream_cmds)
        stream_bytes = stream_body.encode('latin1')
        stream_len = len(stream_bytes)

        page_str = (
            f"{p_id} 0 obj\n"
            f"<< /Type /Page /Parent 2 0 R\n"
            f"   /MediaBox [0 0 595.28 841.89]\n"
            f"   /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >>\n"
            f"   /Contents {c_id} 0 R\n"
            f">>\nendobj\n"
        )
        content_str = (
            f"{c_id} 0 obj\n"
            f"<< /Length {stream_len} >>\n"
            f"stream\n"
            f"{stream_body}\n"
            f"endstream\nendobj\n"
        )
        all_objs.append(page_str)
        all_objs.append(content_str)

    # Now construct the complete PDF binary and xref table
    header = b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"
    body = b""
    offsets = []

    for obj in all_objs:
        offsets.append(len(header) + len(body))
        body += obj.encode('latin1')

    xref_offset = len(header) + len(body)
    total_objects = len(all_objs) + 1

    xref = f"xref\n0 {total_objects}\n0000000000 65535 f \n"
    for off in offsets:
        xref += f"{off:010d} 00000 n \n"

    trailer = (
        f"trailer\n"
        f"<< /Size {total_objects}\n"
        f"   /Root 1 0 R\n"
        f">>\n"
        f"startxref\n"
        f"{xref_offset}\n"
        f"%%EOF\n"
    )

    pdf_bytes = header + body + xref.encode('latin1') + trailer.encode('latin1')
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with open(filename, 'wb') as f:
        f.write(pdf_bytes)
    return len(pdf_bytes)

if __name__ == '__main__':
    p1 = [
        "# Chapter 1: Introduction to Programming with C",
        "This handout covers foundational concepts of imperative programming in C.",
        "",
        "## 1.1 Fundamental Programming Concepts",
        "- Algorithms, Flowcharts, and Pseudocode representations.",
        "- Machine Language, Assembly Language, and High-Level Languages.",
        "- Compiler vs Interpreter: Compilation stages (Preprocessing, Compilation, Assembly, Linking).",
        "- The C Preprocessor and Header Files (#include <stdio.h>, #define constants).",
        "",
        "## 1.2 Structure of a C Program",
        "- Documentation Section and Header File Inclusions.",
        "- Global Declarations and Function Prototypes.",
        "- The main() function: Entry point, command line arguments, and return types.",
        "",
        "## 1.3 Sample First Program",
        "    #include <stdio.h>",
        "    int main() {",
        "        printf(\"Welcome to EDPS Course Notes!\\n\");",
        "        return 0;",
        "    }"
    ]

    p2 = [
        "# Chapter 2: Variables, Data Types & Operators",
        "Understanding memory representation, primitive types, and operator precedence.",
        "",
        "## 2.1 Primitive Data Types & Modifiers",
        "- Integer Types: short, int, long, unsigned int with signedness rules.",
        "- Floating Point: float (single precision), double (double precision), long double.",
        "- Character Type: char, ASCII character encoding, escape sequences (\\n, \\t).",
        "- Storage Classes: auto, register, static, extern and variable scope.",
        "",
        "## 2.2 Operators and Expression Evaluation",
        "- Arithmetic Operators: +, -, *, /, % (modulus on integral operands).",
        "- Relational and Logical Operators: <, <=, >, >=, ==, !=, &&, ||, !.",
        "- Bitwise Operators: &, |, ^, ~, <<, >> for hardware-level manipulation.",
        "- Operator Precedence and Associativity Table.",
        "",
        "## 2.3 Formatted Input / Output",
        "- printf() format specifiers: %d, %f, %c, %s, %lf, %p, width and precision flags.",
        "- scanf() input buffer, address-of operator (&), and whitespace handling."
    ]

    p3 = [
        "# Chapter 3: Practice Problem Set & Review",
        "Complete the following lab assignments before the next lecture session.",
        "",
        "## 3.1 Lab Exercises",
        "- Exercise 1: Write a C program to compute real and complex roots of a quadratic equation.",
        "- Exercise 2: Implement a menu-driven temperature conversion utility (Celsius / Fahrenheit).",
        "- Exercise 3: Calculate gross salary given basic pay, DA (40%), and HRA (20%).",
        "- Exercise 4: Reverse a 4-digit integer and determine if it is a palindrome.",
        "- Exercise 5: Implement bitwise flags for student permission management.",
        "",
        "## 3.2 Recommended Textbooks & References",
        "- Programming in ANSI C by E. Balagurusamy (8th Edition, McGraw Hill).",
        "- The C Programming Language by Brian W. Kernighan and Dennis M. Ritchie (Prentice Hall).",
        "- EDPS Central Digital Library Course Portal (Notes & Slides)."
    ]

    # Generate to both root and backend uploads
    paths = [
        'uploads/notes/sample_unit1_notes.pdf',
        'backend/uploads/notes/sample_unit1_notes.pdf'
    ]
    for p in paths:
        size = create_valid_pdf(p, "Unit 1: Programming Principles with C", "IT101", "Programming Principles with C", [p1, p2, p3])
        print(f"Generated {p}: {size} bytes, 3 pages.")
