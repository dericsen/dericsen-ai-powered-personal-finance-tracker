# AI-powered Personal Finance Tracker

## Overview
A personal finance tracking application with AI-powered insights and predictions, designed for Indonesian users. The application provides comprehensive financial management with intelligent analytics and forecasting capabilities.

## Authentication
- Internet Identity integration for secure user authentication
- User-specific data isolation and privacy protection

## Core Features

### Dashboard
- Overview of financial status with current balance, monthly income, and expenses
- Visual charts displaying income vs expenses trends
- Monthly spending patterns visualization
- Expense breakdown by categories
- Quick access to recent transactions

### Transaction Management
- Manual transaction entry with fields:
  - Transaction type (income/expense)
  - Amount
  - Category selection
  - Date
  - Optional notes
- Edit and delete existing transactions
- Transaction history with filtering and search capabilities

### Budget Management
- Budget setting for different expense categories
- Budget vs actual spending comparison
- Overspending alerts and warnings

### AI Predictions and Insights
- Next month expense forecasting based on historical data
- Spending anomaly detection when expenses exceed normal patterns
- Category-wise spending analysis and recommendations
- Simple explanations of AI predictions and insights
- Trend analysis with actionable recommendations

### Financial Reports
- Comprehensive financial reports generation
- PDF export functionality for reports
- Monthly and custom date range reporting

## Backend Data Storage
The backend stores the following data per user:
- User profile information
- Complete transaction history with categories, amounts, dates, and notes
- AI prediction history and insights
- Budget settings and thresholds
- User preferences and settings

## Backend Operations
- CRUD operations for transactions (create, read, update, delete)
- Financial data aggregation (total income, expenses, net balance)
- Moving average-based expense prediction algorithms
- Anomaly detection logic for unusual spending patterns
- Data export functionality for reports
- Complete user data deletion for GDPR compliance

## AI Analytics
- Time-series forecasting using moving averages for 1-3 month predictions
- Category-based spending analysis
- Threshold-based anomaly detection
- Insight generation with explanations in Indonesian
- Trend identification and recommendation engine

## Data Security and Privacy
- User data hashing and secure storage
- Per-user data namespace isolation
- GDPR compliance with complete data deletion capability
- Transaction logging for audit purposes

## User Interface Language
All interface elements, messages, insights, and explanations are in Indonesian language.
