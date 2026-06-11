# MediView Project Explanation

Welcome to the **MediView** project! This document explains how everything works behind the scenes, using simple analogies so you don't need any prior medical or technical background to understand it.

---

## 1. The Medical Jargon, Explained Simple

Before we look at the code, let's understand the medical concepts we are dealing with.

### **DICOM** (Digital Imaging and Communications in Medicine)
- **What it is:** The standard file format for medical images (like MRI, CT, X-Ray).
- **Analogy:** Think of a standard image file (like a JPEG or PNG) as a simple photograph. A **DICOM** file is like a photograph that is permanently stapled to a thick folder of paperwork. This "paperwork" (called *Metadata*) contains the patient's name, age, what part of the body was scanned, the date, and the exact settings of the MRI machine. 

### **PACS** (Picture Archiving and Communication System)
- **What it is:** A specialized database system used by hospitals to store, manage, and retrieve massive amounts of medical images.
- **Analogy:** It's essentially a highly secure, private "Google Drive" or digital library built specifically for those heavy DICOM files. 

### **Orthanc**
- **What it is:** A specific, lightweight, free software program that acts as a PACS server.
- **Analogy:** If PACS is the concept of a "digital library", Orthanc is the specific librarian and library building we are using for this project. We run Orthanc locally on our computer so we have our own mini-database to test with.

### **CornerstoneJS**
- **What it is:** A JavaScript library that renders DICOM images in web browsers.
- **Analogy:** Standard web browsers (Chrome, Safari) only know how to read simple images like JPEGs. They have no idea how to read the complex DICOM format. **CornerstoneJS** acts as a translator. It reads the complex mathematical data inside the DICOM file and manually draws the medical image onto the screen. It also provides the "tools" doctors need, like adjusting brightness/contrast, zooming, and drawing annotations.

### **OHIF** (Open Health Imaging Foundation)
- **What it is:** An open-source, full-featured web application for viewing medical images.
- **Analogy:** If CornerstoneJS provides the "engine" and the wheels, OHIF is an entire pre-built "car". In our project, we are building our own custom "car" (the MediView UI) but we are using the CornerstoneJS "engine" under the hood to handle the heavy lifting.

---

## 2. How Our Project is Built (The Architecture)

Now let's look at how the different parts of the **MediView** codebase talk to each other to make the application work.

Our application is split into three main layers: **The Storage (Orthanc)**, **The Middleman (Node.js Backend)**, and **The Screen (React Frontend)**.

```mermaid
flowchart TD
    UI[React Frontend (CornerstoneViewer)]
    Backend[Node.js Server (Middleman)]
    Orthanc[(Orthanc PACS Database)]
    AI[Google Gemini AI]

    UI <-->|Asks for Images & Data| Backend
    Backend <-->|Fetches DICOM files| Orthanc
    Backend <-->|Sends Metadata to summarize| AI
```

### Layer 1: The Storage (Orthanc & Docker)
* **Files:** `docker-compose.yml`, `orthanc.json`
* **What it does:** We use a tool called **Docker** to create a tiny, isolated "virtual computer" running on your machine. Inside this virtual computer, we run **Orthanc**. This acts as our secure vault holding all the DICOM files.

### Layer 2: The Middleman (Node.js Backend)
* **Files:** `server/server.js`
* **What it does:** This is a small web server we built. It has two main jobs:
  1. **The Bridge:** Web browsers have strict security rules that prevent the frontend from talking directly to Orthanc on a different port. Our server acts as a "Proxy" bridge. The frontend asks the server for an image, the server asks Orthanc, gets it, and hands it back to the frontend.
  2. **The AI Doctor:** When you look at an image, it has a lot of confusing medical metadata. The backend has a special feature (`/api/summarize`) that takes this raw data and sends it to **Google Gemini AI**. We tell the AI, "You are an expert radiologist, translate this data into a plain-English summary." The AI sends back a readable summary, and the server gives it to the frontend.

### Layer 3: The Screen (React Frontend)
* **Files:** `medi-view/src/components/CornerstoneViewer.jsx`
* **What it does:** This is what the user actually clicks and sees.
  - When you select a patient, it asks the backend for the list of images.
  - It uses **CornerstoneJS** to download the massive DICOM file and paint it onto the screen.
  - It handles all your mouse inputs. For example, scrolling your mouse wheel flips through the "slices" (instances) of an MRI. Clicking the toolbar buttons lets you zoom, pan, or adjust the window level (brightness/contrast specific to medical imagery).

## Summary of the Flow
1. You open the app.
2. The **Frontend** asks the **Backend** for a list of patients/studies.
3. The **Backend** retrieves this list from **Orthanc** and passes it forward.
4. You click on a brain scan. The **Frontend** tells **CornerstoneJS** to download that specific image through the **Backend**.
5. The **Backend** also sends the confusing technical details of the scan to **Google Gemini AI**, which translates it into a neat summary for you to read on the screen.
