# Open Source Software Notices & License Inventory

**Product:** Flazly (Instagram Sales Agent & CRM)  
**Date:** November 14, 2026 | Version 2026.1  

This document provides notice of open-source software libraries, frameworks, and tools incorporated into or distributed with the Flazly frontend web application and backend API service.

---

## License Conflict & Redistribution Audit

- **Copyleft (GPL / AGPL):** Zero GPL or AGPL dependencies are linked, bundled, or statically compiled.
- **Permissive Distribution:** All utilized packages are licensed under widely recognized, permissive open-source licenses (MIT, Apache 2.0, BSD-3-Clause, ISC).
- **Compliance Status:** Fully compliant with copyright notice and license preservation requirements.

---

## 1. Frontend Dependencies (`frontend/package.json`)

| Package | Version | License | Primary Purpose | Copyright / Project Link |
|---|---|---|---|---|
| `react` | ^19.2.4 | MIT | UI Library | Meta Platforms, Inc. |
| `react-dom` | ^19.2.4 | MIT | DOM Renderer | Meta Platforms, Inc. |
| `react-router-dom` | ^7.14.0 | MIT | Client-side Routing | Remix Software Inc. |
| `vite` | ^8.0.4 | MIT | Build Tooling & Bundler | Yuxi (Evan) You |
| `tailwindcss` | ^4.2.2 | MIT | CSS Framework | Tailwind Labs Inc. |
| `framer-motion` | ^12.38.0 | MIT | Animation Primitives | Framer B.V. |
| `lucide-react` | ^1.7.0 | ISC | Vector Icon Set | Lucide Project |
| `axios` | ^1.14.0 | MIT | HTTP Client | Matt Zabriskie |
| `recharts` | ^3.8.1 | MIT | SVG Charting | Recharts Group |
| `reactflow` | ^11.11.4 | MIT | Node Workflow Visualizer | webkid GmbH |
| `socket.io-client` | ^4.8.3 | MIT | Real-time WebSockets | Automattic Inc. |
| `clsx` | ^2.1.1 | MIT | Class Utility | Luke Edwards |
| `tailwind-merge` | ^3.5.0 | MIT | Utility Merge | Dany Castillo |
| `@react-oauth/google` | ^0.13.5 | MIT | Google Sign-In SDK | Momen Sherif |
| `lenis` | 1.3.27 | MIT | Smooth Scroll Physics | Studio Freight |

---

## 2. Backend Dependencies (`backend/package.json`)

| Package | Version | License | Primary Purpose | Copyright / Project Link |
|---|---|---|---|---|
| `@nestjs/core` | ^10.2.7 | MIT | Server Framework | Kamil Myśliwiec |
| `@nestjs/common` | ^10.2.7 | MIT | NestJS Modules | Kamil Myśliwiec |
| `@nestjs/typeorm` | ^10.0.0 | MIT | ORM Integration | Kamil Myśliwiec |
| `typeorm` | ^0.3.17 | MIT | Database ORM | TypeORM Community |
| `pg` | ^8.20.0 | MIT | PostgreSQL Client | Brian Carlson |
| `ioredis` | ^5.3.2 | MIT | Redis Driver & Caching | Zihua Li |
| `bcrypt` | ^6.0.0 | MIT | Password Hashing | Nick Campbell |
| `jsonwebtoken` / `@nestjs/jwt` | ^10.1.1 | MIT | Token Authentication | Auth0 |
| `nodemailer` | ^6.9.7 | MIT | SMTP Transactional Mail | Andris Reinman |
| `speakeasy` | ^2.0.0 | MIT | TOTP 2FA Generation | Michael Phan-Ba |
| `qrcode` | ^1.5.4 | MIT | QR Code Generator | Ryan Day |
| `axios` | ^1.6.0 | MIT | Outbound HTTP Client | Matt Zabriskie |
| `helmet` | ^7.0.0 | MIT | HTTP Security Headers | Evan Hahn |
| `compression` | ^1.7.4 | MIT | Response Compression | Expressjs Group |
| `class-validator` | ^0.14.0 | MIT | DTO Validation | Umed Khudoiberdiev |
| `class-transformer` | ^0.5.1 | MIT | Object Hydration | Umed Khudoiberdiev |
| `tesseract.js` | ^7.0.0 | Apache 2.0 | OCR Engine (Story Parsing) | Jerome Wu |
| `razorpay` | ^2.9.6 | MIT | Payment Gateway SDK | Razorpay Software Pvt. Ltd. |

---

## 3. Font and Asset Licenses

- **Inter Font:** Licensed under the [SIL Open Font License, Version 1.1](https://openfontlicense.org). Designed by Rasmus Andersson.
- **Plus Jakarta Sans:** Licensed under the [SIL Open Font License, Version 1.1](https://openfontlicense.org). Designed by Tokotype.
- **Lucide Icons:** Licensed under the [ISC License](https://opensource.org/licenses/ISC).

---

## 4. Standard MIT License Text

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 5. Apache License, Version 2.0 (Notice)

Applicable libraries (e.g. `tesseract.js`) are licensed under the Apache License, Version 2.0 (the "License"). You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0.
