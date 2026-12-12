# Internship Presentation Script

**Presenter:** Md. Istiak Alam  
**ID:** 0692230005101005 | **Batch:** CSE-20  
**Institution:** Department of Computer Science & Engineering, Notre Dame University Bangladesh  
**Organization:** Variation Communications Ltd.  
**Supervisor:** Nafisa Tabassum, Lecturer, Department of CSE, NDUB  
**Total Duration:** ~5 Minutes (14 Slides)

---

### Slide 1: Title Slide *(0:00 – 0:20)*
> Assalamu Alaikum and good morning, everyone. Respectable faculty members, my honorable supervisor Nafisa Tabassum, and my dear classmates—thank you for giving me the opportunity to present today.  
>
> My name is **Md. Istiak Alam**, ID **0692230005101005**, from **Batch CSE-20** at **Notre Dame University Bangladesh**. Today, I will present my software development internship experience at **Variation Communications Limited**.

---

### Slide 2: Introduction *(0:20 – 0:40)*
> I completed a three-month internship as a **Software Development Intern** at Variation Communications Limited, located in Banani, Dhaka.  
>
> My internship ran from **1st September 2026 to 1st December 2026**. During this time, my primary assignment was working on the **Digital Marriage System** project alongside the engineering team.

---

### Slide 3: Overview of the Organization *(0:40 – 1:05)*
> Let me briefly introduce the company. **Variation Communications Limited** is an IT and software development company in Bangladesh, established in **2016**.  
>
> Guided by its motto, *"Innovation with Variation,"* the company builds customized software, ERP systems, **Cash Counter POS**, **Variation HRM**, e-commerce websites, mobile applications, and digital marketing solutions from its head office in Banani.

---

### Slide 4: Overview of the Organization (Cont.) — Goals & Membership *(1:05 – 1:25)*
> The organization focuses on three main goals:
> * Delivering **tailored software innovation** for modern businesses,
> * Improving efficiency through **workflow automation**, and
> * Ensuring reliable **client excellence**.  
>
> Variation Communications Limited is also a proud member of **BASIS**, the Bangladesh Association of Software and Information Services.

---

### Slide 5: Assigned Responsibilities *(1:25 – 1:50)*
> During my internship, I had five key responsibilities:
> 1. Assisting with website development and routine maintenance,
> 2. Supporting coding, testing, and debugging tasks,
> 3. Contributing directly to modules of the **Digital Marriage System**,
> 4. Following company policies and coding standards, and
> 5. Documenting my deliverables while strictly maintaining client data confidentiality.

---

### Slide 6: Technical Skills Applied *(1:50 – 2:10)*
> To complete my tasks, I worked with a modern web development stack:
> * **Frontend:** HTML5, CSS3, SCSS, and Bootstrap 5.
> * **Backend & Cloud:** Node.js along with Cloudflare D1 and R2.
> * **Tools & Version Control:** Visual Studio Code, Git, and GitHub for daily development and collaboration.

---

### Slide 7: Project 01 Overview — Digital Marriage System *(2:10 – 2:30)*
> Now, I would like to share the two main projects I worked on. My first project is the **Digital Marriage System**.  
>
> It is a secure, verified, and accessible digital platform designed for Bangladesh to modernize how marriage records are registered, stored, and verified online.

---

### Slide 8: Key Features & Modules *(2:30 – 2:55)*
> This system includes several practical features:
> * Users can **verify marriage records** instantly using a certificate number, ID, or QR code.
> * There is a dedicated **Marriage Authority panel** for authorized registrars and administrators, along with a wedding marketplace and statistics dashboard.
> * The entire interface is **fully responsive** across desktop, tablet, and mobile devices.

---

### Slide 9: Project 02 Overview — ZKTeco F18 Real-Time Attendance Bridge *(2:55 – 3:15)*
> My second project is the **ZKTeco F18 Real-Time Attendance Bridge**.  
>
> The ZKTeco F18 is a standalone fingerprint attendance device. Normally, it stores employee punches inside its local memory, meaning HR staff have to copy data manually using a USB drive or export files—making attendance data delayed and hard to monitor.

---

### Slide 10: Solving Problems — Problem to Solution *(3:15 – 3:45)*
> **Before** this bridge, HR data lagged behind real time, payroll reports were prone to manual errors, and administrators could not tell if a scanner went offline.  
>
> **After** implementing our real-time bridge:
> * The scanner pushes every fingerprint scan directly to our server on **port 4370**.
> * Our Node.js bridge parses the record, broadcasts clean JSON via **WebSocket on port 8080**, and forwards it immediately to the HR API.
> * It also updates a live dashboard and removes duplicate logs automatically.

---

### Slide 11: Project 02 Overview (Cont.) — Live Scanner Monitor *(3:45 – 4:05)*
> Here is a live view of the monitor and terminal running in Node.js.  
>
> As shown on screen, the bridge detects the connected ZKTeco F18 terminal, logs every employee check-in, check-out, and break time within seconds, displays connection history, and confirms that each record is accepted by the HR API.

---

### Slide 12: Challenges Faced & Solutions *(4:05 – 4:30)*
> During development, I faced two major technical challenges:
> 1. **Dual Firmware Modes:** Different devices used either legacy raw-TCP PUSH or newer HTTP-ADMS. I solved this by building **per-connection protocol auto-detection** and an **ACK handshake state machine**.
> 2. **Device Clock Errors:** The hardware clock occasionally sent incorrect timestamps, so I resolved this by extracting and validating the accurate scan time directly from the **raw JSON payload**.

---

### Slide 13: Conclusion — Key Achievements & Learnings *(4:30 – 4:50)*
> Overall, this internship gave me strong hands-on experience in full-stack web development, hardware-to-web integration, real-time WebSockets, and production debugging.  
>
> Most importantly, I am very grateful to share that following the successful completion of my internship, I secured a **full-time position** at **Variation Communications Limited**.

---

### Slide 14: References & Closing *(4:50 – 5:00)*
> Finally, here are the official websites, portals, and technical repositories referenced in my work.  
>
> Thank you all for your time and kind attention—I am happy to answer any questions you may have.

---

### Quick Delivery Tips
* **Pacing:** Speak calmly and pause for 1–2 seconds each time you advance to the next slide.
* **Key Highlights:** Emphasize your two live projects (Slides 7–11) and your transition to a full-time role (Slide 13).
