# 🇮🇳 IndiaHelpDesk – Your Services, Simplified

**IndiaHelpDesk** is a multilingual, AI-powered government services discovery and guidance platform designed to help Indian citizens find government services, explore welfare schemes, understand eligibility criteria, prepare required documents and access official application portals — all from one place.

Our goal is to simplify access to government information through an intuitive interface, intelligent assistance and regional language support.

<p align="center">
  <strong>Discover Government Services. Understand Schemes. Access Official Resources.</strong>
</p>

---

## 🌐 Project Overview

Navigating government websites and understanding application procedures can be difficult and time-consuming.

IndiaHelpDesk addresses this challenge by bringing government service information and scheme guidance into one organized platform.

Citizens can search for services, explore schemes, read application guides, check eligibility and interact with an AI Assistant in their preferred supported language.

**IndiaHelpDesk is an independent information and guidance platform. It is not affiliated with or operated by the Government of India or any government department.**

---

## ✨ Key Features

### 1. Government Services Discovery
- Explore government services through organized categories and subcategories.
- Discover Central Government and State/UT-level services.
- Search services by name, category and related keywords.
- View detailed service information.
- Access official government application portals.
- Browse service guides with structured information.

### 2. Government Schemes Discovery
- Explore government welfare schemes.
- Find schemes based on beneficiary groups.
- Understand scheme objectives and benefits.
- Review eligibility requirements.
- Discover application procedures and required documents.
- Access official scheme information and portals.

### 3. Detailed Service Guides

Service detail pages organize information into nine sections:

1. Overview.
2. Who can apply?
3. Eligibility conditions.
4. Required documents.
5. Fees & processing time.
6. Step-by-step process.
7. How to track.
8. FAQs.
9. Official source & verification.

### 4. AI-Powered Government Assistance
- Ask questions about government services and schemes.
- Discover relevant services from natural-language questions.
- Get guidance about eligibility and application procedures.
- Find relevant service pages.
- Receive contextual answers and official source references where available.
- Ask follow-up questions.

### 5. Voice Assistant
- Interact with the AI Assistant using voice input.
- Convert speech into text where supported.
- Ask questions without manually typing.
- Receive responses in the selected language where supported by the configured AI and speech models.

### 6. Multilingual Support

IndiaHelpDesk supports four languages:

| Language | Code | Native Name |
|---|---|---|
| English | en | English |
| Gujarati | gu | ગુજરાતી |
| Hindi | hi | हिन्दी |
| Marathi | mr | मराठी |

Language support covers the website interface and localized content where translations are available.

### 7. Smart Search
- Search government services and schemes.
- Receive relevant suggestions.
- Find information through keywords and related terms.
- Discover matching services from user queries.

### 8. Eligibility Checker
- Explore potentially relevant schemes based on user-provided information.
- Understand eligibility conditions.
- Identify matching opportunities.
- Review the reasons behind suggested matches.

Eligibility results are informational and do not guarantee government approval or benefit eligibility.

### 9. User Features
- User registration and login.
- Personal account.
- Saved services and schemes, where available.
- Language preferences.
- Access to supported user-specific features.

### 10. Admin Dashboard
A dedicated administration interface for managing platform content.

Administrative capabilities include:
- Service management.
- Scheme management.
- Category management.
- Content verification.
- Translation management.
- User management.
- Feedback management.
- Dashboard analytics where supported.

### 11. Responsive Design
Designed to adapt to:
- Desktop computers.
- Laptops.
- Tablets.
- Android smartphones.
- iPhones.

### 12. Branding and User Experience
- IndiaHelpDesk animated logo introduction.
- Modern navigation.
- Consistent burgundy-and-white visual identity.
- Responsive service and scheme cards.
- Structured information pages.
- User-friendly interactions.

---

## 🛠️ Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- TanStack Query
- React Hook Form
- Zod
- Lucide Icons

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Zod
- Helmet
- CORS
- Express Rate Limit

### AI & Intelligent Features

- Configurable AI model integration.
- Retrieval-Augmented Generation (RAG), where configured.
- MongoDB-based knowledge retrieval.
- Speech-to-text integration.
- Multilingual AI response generation.

### Database & Storage

- MongoDB Atlas.
- Mongoose schemas and models.
- Cloudinary or other configured storage integrations, where used.

### Deployment

- Vercel for frontend hosting, if configured.
- Render or another Node.js hosting provider for backend deployment.
- MongoDB Atlas for cloud database hosting.

---

## 🏗️ Project Structure

The following is a high-level illustration. Refer to the actual repository for the current implementation.

```text
IndiaHelpDesk/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── contexts/
│   ├── services/
│   ├── utils/
│   ├── types/
│   ├── messages/
│   │   ├── en.json
│   │   ├── gu.json
│   │   ├── hi.json
│   │   └── mr.json
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   └── package.json
│
├── docs/
│
├── .gitignore
├── README.md
└── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites

Install the following:

- Node.js (LTS recommended).
- npm.
- Git.
- MongoDB Atlas account or accessible MongoDB instance.

### 1. Clone the repository

```bash
git clone https://github.com/suhaniparmar511/IndiaHelpDesk.git
```

Navigate to the project:

```bash
cd IndiaHelpDesk
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create the backend `.env` file using the project's actual environment variable requirements.

Example configuration:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

FRONTEND_URL=http://localhost:3000

# Add other AI, voice, storage and service
# configuration variables required by your implementation.
```

For the frontend, configure the API base URL using the environment variable expected by the existing application.

Example:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**Security:**
- Never commit `.env` files.
- Never expose database credentials.
- Never put private API tokens in `NEXT_PUBLIC_` variables.
- Use `.env.example` with placeholder values.
- Keep production secrets in your hosting provider's environment settings.

### 5. Start the backend

```bash
cd backend
npm run dev
```

Expected local backend address, if configured:

```text
http://localhost:5000
```

### 6. Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open:

```text
http://localhost:3000
```

**Note:** Confirm the available scripts in each `package.json`. Commands may differ depending on the current project configuration.

---

## 🔐 Authentication & Security

IndiaHelpDesk uses a separate authentication model for administrators and regular users.

Security principles:

- Password hashing.
- JWT-based authentication.
- Backend authorization checks.
- Input validation.
- Secure environment variable management.
- API security middleware.
- Separate admin and user account storage.
- Protected administrative operations.

Public registration must never grant administrator privileges.

---

## 🌍 Multilingual Experience

The platform is designed to make government information more accessible through regional languages.

Supported languages:

- English.
- ગુજરાતી.
- हिन्दी.
- मराठी.

The selected language is intended to apply consistently to navigation, forms, service and scheme information, AI responses and administrative interfaces wherever localized content is available.

---

## 🛡️ Information Accuracy & Official Sources

Government rules, eligibility requirements, fees, deadlines and application procedures may change.

IndiaHelpDesk aims to provide organized guidance using official government resources.

Users should:
- Check the linked official government portal before applying.
- Confirm the latest eligibility requirements.
- Verify applicable fees and deadlines.
- Follow the instructions of the relevant government department.

IndiaHelpDesk does not guarantee application approval, eligibility or the accuracy of information that has not been independently verified.

---

## 🚀 Future Improvements

Potential development areas include:

- Expanded verified government service coverage.
- Improved multilingual semantic search.
- More advanced AI-based service recommendations.
- Document readiness assistance.
- Enhanced scheme comparison.
- Application tracking tools.
- Government service update notifications.
- Improved accessibility.
- Progressive Web App (PWA) support.
- Expanded voice accessibility.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your changes.
5. Submit a pull request with a clear description.

Please avoid committing credentials, private user information or unrelated generated files.

---

## 📄 License

No license has been specified in this repository documentation.

Unless a license is added to the repository, do not assume that the code is available for unrestricted reuse, redistribution or modification.

---

## 👨‍💻 Project

**IndiaHelpDesk – Your Services, Simplified**

GitHub Repository:

https://github.com/suhaniparmar511/IndiaHelpDesk

---

<p align="center">
  <strong>Making Government Information Easier to Discover and Understand.</strong>
  <br/>
  Built with ❤️ to simplify access to public services in India.
</p>
