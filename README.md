# EXPERIMENTAL STRESS ANALYSIS

### EMT 5203 | Dedan Kimathi University of Technology

**Interactive Engineering Analysis Platform**

## Project Overview

Experimental Stress Analysis is an interactive web-based engineering application developed to demonstrate and perform important stress and strain analysis calculations.

The platform provides tools for analysing two-dimensional stress states, determining principal stresses and maximum shear stress, and calculating strain and stress components from rectangular and delta strain gauge rosettes.

The application combines engineering theory with interactive numerical calculations and graphical visualisation to support learning and practical engineering analysis.

## Project Objectives

- Develop an interactive platform for experimental stress analysis.
- Perform two-dimensional stress transformation calculations.
- Determine principal stresses and maximum shear stress.
- Analyse rectangular and delta strain gauge rosettes.
- Visualise stress states using engineering diagrams.
- Validate numerical results against theoretical reference values.
- Provide a simple and accessible interface for engineering students.

## Main Features

###  Two-Dimensional Stress Analysis

The application accepts:

- Normal stress in the X-direction (σx).
- Normal stress in the Y-direction (σy).
- Shear stress (τxy).
- Rotation angle (θ).

It calculates:

- Principal stresses (σ₁ and σ₂).
- Principal plane orientations.
- Maximum and minimum shear stresses.
- Normal and shear stresses on rotated planes.
- Stress invariants.

###  Mohr's Circle

The application provides a graphical representation of the two-dimensional stress state using Mohr's Circle.

The visualisation helps demonstrate:

- Average normal stress.
- Circle radius.
- Principal stress locations.
- Maximum shear stress.
- Original and transformed stress points.

### Rectangular Strain Rosette

The rectangular rosette module uses strain measurements taken at 0°, 45° and 90°.

It determines:

- Normal strain components.
- Engineering shear strain.
- Principal strains.
- Principal strain directions.
- Principal stresses using the material properties.

###  Delta Strain Rosette

The delta rosette module uses strain measurements taken at 0°, 60° and 120°.

It calculates the corresponding normal strain components, engineering shear strain, principal strains and principal stresses.

###  Validation System

The application includes a validation module for checking calculated engineering results against predefined theoretical reference values.

This helps assess the accuracy and reliability of the implemented calculations.

##  Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Engineering calculations and interactivity |
| Chart.js | Graphical visualisations |
| GitHub | Source code management |
| GitHub Pages | Website hosting and deployment |

##  Project File Structure

```text
EMT5203-Stress-Analysis/
│
├── index.html
├── style.css
├── stress.js
├── rosette.js
├── visualization.js
├── validation.js
└── README.md
```

##  How to Use the Application

1. Open the application using the deployed website link.
2. Navigate to the required analysis section.
3. Enter the relevant stress or strain measurements.
4. Enter the material properties where required.
5. Click the appropriate calculation button.
6. Review the calculated engineering results.
7. Examine the graphical visualisations.
8. Use the validation section to evaluate the numerical calculations.

##  Installation and Access

The application runs directly in a modern web browser.

No additional software installation is required for normal use.

To access the deployed application:

**Live Application:**  
https://eknlucky71-star.github.io/-EMT5203-Stress-Analysis/

To run the project locally:

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` using a modern web browser.
4. Ensure an internet connection is available for the Chart.js CDN dependency.

##  Academic Information

**Course:** EMT 5203 – Experimental Stress Analysis  
**Institution:** Dedan Kimathi University of Technology  
**Programme:** B.Sc. Mechatronics Engineering

##  Developer

**Developed as an academic engineering web application for EMT 5203.**

The project demonstrates the application of stress transformation theory, strain gauge rosette analysis, numerical computation and graphical engineering visualisation in a browser-based environment.

---

*Experimental Stress Analysis – Interactive Engineering Analysis Platform.*
