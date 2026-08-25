# Disclosure Policy Module

Story 1.6 & Architecture Compliance owner for user-facing privacy and data collection disclosures.

## Architecture

This module owns the policy projections for data collection consent and readiness disclosures. The UI (`ConsentView`, `ReadinessView`) consumes policy projections from `src/policy/disclosure/index.ts` rather than hardcoding privacy statements or risk interpretations.

## Exports

- `projectDisclosure(dataClasses)`: Generates a full disclosure projection including general local storage statements and per-class privacy disclosures.
- `projectClassDisclosure(dataClass)`: Projects disclosure details for an individual data class.
- `GENERAL_DISCLOSURE_STATEMENTS`: Canonical policy copy for local storage, non-transmission, and sensitivity risks.
