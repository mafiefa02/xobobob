# xobobob - Frontend Challenge

This project is a single-page, fully responsive web application built for a frontend challenge. The final application integrates an Alpine.js-powered image carousel, features a data table populated from a REST API, and includes a registration form.

## Features

- **Dynamic Image Carousel**: A simple image carousel/slider component that displays a series of images. The carousel is fully interactive (navigation buttons, auto-advance) using Alpine.js directives.
- **Company List Table**:
  - Fetches a list of companies from the mock API endpoint: `https://json-placeholder.mock.beeceptor.com/companies`.
  - Implements effective loading, success, and error states using React Hooks.
  - Presents the fetched company data in a clean, professional HTML table that is visually appealing, easy to read, and fully responsive.
- **Company Registration Form**:
  - A form with input fields for a new company, including text inputs, a combobox/dropdown, a radio group, and a checkbox.
  - Implements a simple, visible navigation mechanism to switch between the Company List (Table) and the Form view.
  - The form fields are not required to handle state, validation, or API submission. The objective is to demonstrate excellent structural HTML and responsive form design using Tailwind CSS.
- **Responsive Design**: The layout is fully functional and tidy on both mobile and desktop devices, prioritizing a modern, professional, and clean aesthetic.

## Technology Stack

- **Next.js**: React framework for server-side rendering and static site generation.
- **React**: A JavaScript library for building user interfaces.
- **Tailwind CSS**: A utility-first CSS framework for rapid UI development.
- **Alpine.js**: A rugged, minimal framework for composing JavaScript behavior in your markup.
- **TypeScript**: A typed superset of JavaScript that compiles to plain JavaScript.

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

Make sure you have pnpm installed. If not, you can install it via npm:

```sh
npm install -g pnpm
```

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/your-username/your-repository.git
   ```
2. Navigate to the project directory:
   ```sh
   cd your-repository
   ```
3. Install the dependencies:
   ```sh
   pnpm install
   ```

### Running the Application

To run the application in development mode, use the following command:

```sh
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
