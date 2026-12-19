# Creators.app | Creator Onboarding and Booking Management

A responsive frontend application built as part of the PurpleMerit Full Stack Developer assignment, implementing the provided Figma designs for creator onboarding, authentication and booking management.

## Features

### Authentication and Onboarding

- Email and mobile authentication flows
- Account registration and password validation
- OTP verification and password recovery
- Profile creation and username validation
- Profile picture upload, cropping and error handling
- Website preview with theme and typography customization

### Booking Management

- Booking dashboard and summary metrics
- Incoming booking requests
- Request details, acceptance and decline workflows
- Upcoming call management
- Call countdowns and in-app notifications
- Booking cancellation and simulated refund feedback

### Availability Management

- Weekly availability scheduling
- Multiple time slots per day
- Time-slot validation and conflict handling
- Copy availability across selected days
- Unavailable date range selection
- Booking preferences and scheduling rules
- Unsaved changes protection

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Component-based UI development |
| TypeScript | Type safety |
| Vite | Development and production builds |
| CSS | Responsive layouts and design tokens |
| Lucide React | Icons |
| Playwright | Automated browser testing |

## Demo Credentials

The application uses simulated authentication for demonstration purposes.

| Scenario | Credentials |
|---|---|
| Existing account | demo@example.com |
| Password | Creator@123 |
| New registration | new@example.com |
| Mobile number | 9876543210 |
| OTP | 123456 |

### Exploring the Application

1. Open the application and select Sign In.
2. Enter the existing account credentials.
3. Select Bookings from the sidebar to explore booking requests.
4. Open a request to accept or decline it.
5. Select Manage Availability to configure weekly schedules.
6. Sign out and use the registration email to explore creator onboarding and website customization.

For registration, use a password containing at least eight characters, including a letter, number and special character.

A JPG or PNG profile image up to 5 MB is required.

## Getting Started

### Prerequisites

- Node.js 22.12+ or 24
- npm

### Installation

```bash
git clone https://github.com/yashwantvijay/purplemerit-assignment.git
cd purplemerit-assignment
npm ci
npm run dev
```

Open http://localhost:5173 in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Testing

Install the Playwright browser dependencies.

```bash
npx playwright install chromium
```

With the development server running, execute the following in a separate terminal.

```bash
npm test
npm run test:auth
npm run test:website
npm run test:booking
npm run test:booking:interactions
npm run test:availability
npm run test:responsive
```

### Visual Verification

```bash
npm run test:visual
npm run test:visual:compare
```

The visual testing workflow covers 45 reference screens and interaction states, comparing browser element measurements against the supplied design specifications.

## Implementation Approach

- Reusable React components with TypeScript interfaces
- Shared design tokens for consistent styling
- Responsive desktop, tablet and mobile layouts
- Form validation and accessible keyboard interactions
- Identity-specific browser storage for demo data
- Automated functional and visual regression testing

## Project Scope

This assignment focuses on frontend implementation and design fidelity.

Authentication, booking transactions, refunds, notifications and video calls are simulated locally. No external backend or payment services are required.

Availability preferences and booking decisions persist in browser storage. The pricing section provides a sample summary, and timezone selection stores the preferred timezone without converting sample call times.

AI-assisted development tools were used in accordance with the assignment instructions.

## Author

**Yashwant V**

[GitHub](https://github.com/yashwantvijay)
