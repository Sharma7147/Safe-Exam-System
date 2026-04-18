import os
from docx import Document

def generate_report():
    input_file = "Report-Vrund.docx"
    output_file = "Safe_Exam_System_Report.docx"
    
    if not os.path.exists(input_file):
        print(f"Error: {input_file} not found.")
        return

    doc = Document(input_file)
    
    # Dictionary of direct string replacements
    replacements = {
        "Patel Vrund Kalpeshbhai": "SHARMA YASHRAJ MANISHBHAI",
        "PATEL VRUND KALPESHBHAI": "SHARMA YASHRAJ MANISHBHAI",
        "Vrund": "Yashraj",
        "220170146052": "220170107130",
        "Competency Based Adaptive Learning System": "Safe Examination System",
        "COMPETENCY BASED ADAPTIVE LEARNING SYSTEM": "SAFE EXAMINATION SYSTEM",
        "CBALS": "SES",
        "Computer Science & Engineering(Data Science)": "Computer Engineering",
        "Computer Science and Engineering(Data Science)": "Computer Engineering",
        "Information and Technology": "Computer Engineering",
        "Dr. Hetal A. Joshiyara": "Prof Karan Bhatt",
        "Dr. Hetal A. Jishoyara": "Prof Karan Bhatt",
        "Dr. Hetal Joshiyara": "Prof Karan Bhatt",
        "Hetal A. Joshiyara": "Prof Karan Bhatt"
    }

    # Helper function to replace text while preserving runs (to keep formatting)
    def replace_text_in_paragraph(paragraph, replacements):
        # First, check if any target string exists in the whole paragraph text
        text = paragraph.text
        found_any = False
        for old_txt in replacements:
            if old_txt in text:
                found_any = True
                break
                
        if not found_any:
            return

        # If found, doing it per run is tricky because words can be split across runs.
        # But for simple names, it often works. If not, we have to rebuild the text.
        # A simpler robust way for docx: if formatting loss for a specific line is acceptable, 
        # we can just overwrite paragraph.text. But we want to preserve formatting.
        # For this script, we'll try to replace within runs first.
        for r in paragraph.runs:
            for old_txt, new_txt in replacements.items():
                if old_txt in r.text:
                    r.text = r.text.replace(old_txt, new_txt)
                    
        # If the word was split across runs, the above won't catch it. 
        # In that case, we overwrite the whole paragraph text (losing intra-paragraph custom formatting).
        text_after = "".join(r.text for r in paragraph.runs)
        still_exists = any(old_txt in text_after for old_txt in replacements)
        if still_exists:
            for old_txt, new_txt in replacements.items():
                text = text.replace(old_txt, new_txt)
            paragraph.text = text

    # Apply general replacements
    for p in doc.paragraphs:
        replace_text_in_paragraph(p, replacements)
        
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    replace_text_in_paragraph(p, replacements)

    # Now let's manually overwrite the Abstract paragraphs to be about Safe Exam System
    # We found earlier that Abstract title was around paragraph 53, and 54-57 were the text.
    # We'll search for the "ABSTRACT" paragraph and replace the following 4 paragraphs.
    abstract_found = False
    abstract_idx = -1
    for i, p in enumerate(doc.paragraphs):
        if "ABSTRACT" in p.text.upper() and len(p.text) < 15:
            abstract_idx = i
            break
            
    if abstract_idx != -1 and abstract_idx + 3 < len(doc.paragraphs):
        p1 = doc.paragraphs[abstract_idx + 1]
        if len(p1.text) > 50:
            p1.text = "The objective of this project is to design and develop the Safe Examination System (SES) – a full-stack web application built to digitize and secure the educational assessment process. The system is developed using React.js on the frontend, FastAPI (Python) on the backend, and PostgreSQL as the database, following modern web development best practices."
            
        p2 = doc.paragraphs[abstract_idx + 2]
        if len(p2.text) > 50:
            p2.text = "SES introduces a highly secure role-based architecture consisting of Examiners and Students. Examiners have the ability to create structured examinations, define subjective and multiple-choice questions, set time limits, and monitor student submissions through a comprehensive dashboard. Students access a personalized dashboard where they can join exams via secure links and track their results."
            
        p3 = doc.paragraphs[abstract_idx + 3]
        if len(p3.text) > 50:
            p3.text = "The core feature of the system is its AI-powered Anti-Cheating Engine, which dynamically enforces a secure testing environment. It prevents unauthorized tab navigation, disables clipboard actions (copy/paste), and enforces full-screen utilization throughout the test duration. Real-time violations are recorded, and automated threshold alerts immediately notify examiners of potential academic dishonesty."
            
        p4 = doc.paragraphs[abstract_idx + 4]
        if len(p4.text) > 20 and "contributes" in p4.text.lower():
            p4.text = "This project contributes toward improving the integrity, accessibility, and reliability of digital education, ensuring strict and fair evaluations across diverse learning environments."

    doc.save(output_file)
    print(f"Successfully generated {output_file}!")

if __name__ == "__main__":
    generate_report()
