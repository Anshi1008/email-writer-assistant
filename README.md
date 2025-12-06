# Email Writer Assistant

AI-powered email automation system that generates **context-aware replies, summaries, and drafts**.

## Tech Stack

- **Frontend:** React (Vite, MUI) – `email-reacter-react`
- **Backend:** Spring Boot + WebClient + Gemini API – `email-writer-sb`
- **Chrome Extension:** Manifest v3 popup + content script – `email-writer-ext`

## Features

- Generate smart replies for incoming emails.
- Summarize long emails into concise bullet points.
- Create new email drafts with custom tone (formal, casual, concise, friendly).
- Chrome extension that works directly on Gmail.

## How to Run

### 1. Backend (Spring Boot)

```bash
cd email-writer-sb
# configure src/main/resources/application.properties with your Gemini API key
mvn spring-boot:run
