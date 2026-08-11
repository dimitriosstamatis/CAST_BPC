# CAST Tool

A web tool for accident analysis with **CAST** (Causal Analysis based on System Theory). It guides an analyst through the five CAST steps, from the losses and hazards to the control structure, the analysis of each component, the systemic factors and the final recommendations. The result can be exported as a PDF report.

The tool was built in the **Bachelor Practical Course System Safety** at the Technical University of Munich (Chair of Software Engineering, summer semester 2026) by Dimitrios Stamatis and Melchi Krishnamoorthy. It builds on an existing STPA tool from the chair, which we turned into a CAST tool.

The screenshots show a real analysis made with the tool. It is the CAST analysis of the fatal Uber ATG test vehicle crash in Tempe, Arizona, on 18 March 2018.

---

### Screenshots

**Overview.** The five CAST steps of a project and their status.

![Overview of the five CAST steps](docs/screenshots/overview.png)

**Step 1, proximate events.** The events before the loss as a timeline, with technical failures and violated safety constraints.

![Proximate events timeline](docs/screenshots/proximate-events.png)

**Step 2, control structure.** A graphical editor for controllers, actuators, sensors and the controlled process, with control actions (solid) and feedback (dashed).

![Control structure editor](docs/screenshots/control-structure.png)

**Step 3, component analysis.** Responsibilities, contributions to the hazardous state, process model flaws and contextual factors for each component.

![Component analysis of the automation](docs/screenshots/component-analysis.png)

**Step 4, systemic factors.** Flaws of the overall control structure, grouped into categories.

![Systemic factors](docs/screenshots/systemic-factors.png)

**Step 5, recommendations.** Improvements, each linked to a component and to the systemic factors it addresses.

![Recommendations](docs/screenshots/recommendations.png)

---

### Features

- **Step 1, basic information.** System and project, losses, hazards and sub-hazards, safety constraints, and proximate events with technical failures. All items can be linked to each other.
- **Step 2, control structure.** Drag-and-drop editor based on d3, with layers, custom styles and diagram export.
- **Step 3, component analysis.** One analysis per component of the control structure, with a status (open or analyzed).
- **Step 4, systemic factors.** Categories and factors that explain why the controls failed as a whole.
- **Step 5, recommendations.** Linked to components and systemic factors.
- **Overview and progress.** Each step can be marked as done.
- **PDF report.** The whole analysis, including the control structure diagram, as one report.
- **Users and projects.** Login with roles, and projects shared between users.

### Tech Stack

- **Frontend.** Angular 19, NgRx, d3
- **Backend.** NestJS 11, GraphQL (Apollo), Prisma, PostgreSQL, JWT authentication
- **PDF report.** Handlebars template, rendered with Puppeteer

### Who Did What

Based on the commit history of the course project.

- **Dimitrios Stamatis.** Turned the STPA tool into a CAST tool and removed the STPA parts. Built losses, hazards and sub-hazards, moved the control structure editor into CAST step 2 with its backend, built step 3 (component analysis), and added the PDF report export.
- **Melchi Krishnamoorthy.** Built safety constraints and proximate events in step 1, step 4 (systemic factors) and step 5 (recommendations), the overview screen with the step status, and design updates of the interface.

---

### Setup

#### Environment Variables

Create a `.env` file in the root directory of the project with the following variables:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

# JWT Configuration
JWT_SECRET="your-secret-key"
ACCESS_TOKEN_EXPIRY_SEC=7200        # 2 hours (in seconds)
REFRESH_TOKEN_EXPIRY_SEC=604800     # 7 days (in seconds)

# Docgen (PDF report export)
FRONTEND_BASE_URL="http://localhost:4200"
```

- `DATABASE_URL` is your PostgreSQL connection string.
- `ACCESS_TOKEN_EXPIRY_SEC` and `REFRESH_TOKEN_EXPIRY_SEC` set how long the login tokens are valid.
- `FRONTEND_BASE_URL` is used by the PDF export to capture the control structure diagram.

Never commit the `.env` file. It is already listed in `.gitignore`.

#### Backend

1. Install PostgreSQL and start it. On macOS:
   ```bash
   brew install postgresql
   brew services start postgresql
   ```
2. Install the dependencies from the project root:
   ```bash
   npm install
   ```
3. Create a database that matches your `DATABASE_URL`. Then generate the Prisma client and run the migrations:
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```
4. Start the backend:
   ```bash
   npm run start:dev
   ```
   It runs at `http://localhost:3000`.

#### Frontend

1. Install Node.js and the Angular CLI:
   ```bash
   npm install -g @angular/cli
   ```
2. Start the frontend from the `frontend` folder:
   ```bash
   cd frontend
   ng serve
   ```
3. Open `http://localhost:4200/` in your browser and register a user.

---

### Documents

- [Final presentation](docs/BPC%20System%20Safety%20%E2%80%93%20CAST.pdf) of the course project

### Note on AI Use

This README and the screenshots were made with the help of the AI assistant Claude (Anthropic). For the screenshots, the tool was run locally with the Tempe analysis as demo data. The code in this repository was not changed for this.
