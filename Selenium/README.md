# Local Worker Finder — Selenium Automation Test Suite

Automated browser end-to-end tests for **Local Worker Finder** using **Python** and **Selenium WebDriver 4** with Google Chrome (Selenium Manager automatic driver resolution).

## 1. Prerequisites
- **Node.js backend** running on `http://localhost:5000` (`cd ..\backend && npm start`)
- **Next.js frontend** running on `http://localhost:3000` (`cd ..\frontend && npm start`)
- **MySQL Server 8.0** running with seeded Hubli database (`local_worker_finder`)
- **Python 3.10+** and **Google Chrome**

## 2. Virtual Environment Setup (Windows CMD)
```bat
cd /d "c:\local worker finder\Selenium"
py -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## 3. Credential Configuration
Copy `.env.example` to `.env` and set test credentials (never commit `.env`):
```bat
copy .env.example .env
```

## 4. Running the Tests
```bat
.venv\Scripts\python.exe run_tests.py
```
Or directly via standard `unittest`:
```bat
.venv\Scripts\python.exe -m unittest test_local_worker_finder -v
```

## 5. Evidence Output Locations
- `evidence/application/` — Landing page, manual login form, Customer/Worker/Admin dashboards
- `evidence/selenium/` — Empty login validation, invalid credentials rejection, Hubli locality worker search
- `evidence/test-results/` — `selenium_terminal_output.txt` and `execution_summary.json`
