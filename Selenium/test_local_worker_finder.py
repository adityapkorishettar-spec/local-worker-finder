"""
Local Worker Finder — Selenium 4 End-to-End Test Suite
Follows the standard Python unittest + Selenium WebDriver pattern.
Credentials are loaded from .env (never hardcoded in test scripts).
"""

import os
import unittest
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC


BASE_DIR = Path(__file__).resolve().parent
EVIDENCE_DIR = BASE_DIR / "evidence"
APP_EVIDENCE = EVIDENCE_DIR / "application"
SEL_EVIDENCE = EVIDENCE_DIR / "selenium"
RES_EVIDENCE = EVIDENCE_DIR / "test-results"

for folder in (APP_EVIDENCE, SEL_EVIDENCE, RES_EVIDENCE):
    folder.mkdir(parents=True, exist_ok=True)


def load_env_file(env_path: Path) -> None:
    """Load key=value pairs from .env without requiring third-party packages."""
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


load_env_file(BASE_DIR / ".env")


class LocalWorkerFinderTests(unittest.TestCase):
    """Automated UI & Role-Based Flow Tests for Local Worker Finder (Hubli)."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.base_url = os.environ.get("LWF_BASE_URL", "http://localhost:3000").rstrip("/")

    def setUp(self) -> None:
        options = Options()
        if os.environ.get("LWF_HEADLESS", "1") == "1":
            options.add_argument("--headless=new")
        options.add_argument("--window-size=1366,860")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        self.driver = webdriver.Chrome(options=options)
        self.wait = WebDriverWait(self.driver, 15)

    def tearDown(self) -> None:
        self.driver.quit()

    # ---- Helpers ----

    def _clear_and_type(self, element, value: str) -> None:
        element.click()
        current_val = element.get_attribute("value") or ""
        if current_val:
            element.send_keys(Keys.END)
            element.send_keys(Keys.BACKSPACE * (len(current_val) + 5))
        if value:
            element.send_keys(value)

    def _login(self, username: str, password: str) -> None:
        self.driver.get(f"{self.base_url}/login")
        user_box = self.wait.until(EC.visibility_of_element_located((By.ID, "username")))
        pass_box = self.wait.until(EC.visibility_of_element_located((By.ID, "password")))
        self._clear_and_type(user_box, username)
        self._clear_and_type(pass_box, password)
        submit_btn = self.driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_btn.click()

    def _logout(self) -> None:
        logout_btn = self.wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "button[title='Log out']"))
        )
        logout_btn.click()
        self.wait.until(EC.presence_of_element_located((By.LINK_TEXT, "Log in")))

    # ---- Test Cases ----

    def test_01_home_page_loads_with_hubli_services(self) -> None:
        """TC01: Verify landing page loads cleanly with Hubli hero heading and service sections."""
        self.driver.get(self.base_url)
        heading = self.wait.until(EC.visibility_of_element_located((By.TAG_NAME, "h1")))
        self.assertTrue(len(heading.text.strip()) > 0, "Landing page H1 heading missing")
        self.assertIn("Local Worker Finder", self.driver.page_source)
        self.driver.save_screenshot(str(APP_EVIDENCE / "01_landing_page.png"))

    def test_02_login_page_no_quick_login_buttons(self) -> None:
        """TC02: Verify /login displays manual form inputs and no direct 1-click role login buttons."""
        self.driver.get(f"{self.base_url}/login")
        user_box = self.wait.until(EC.visibility_of_element_located((By.ID, "username")))
        pass_box = self.wait.until(EC.visibility_of_element_located((By.ID, "password")))
        submit_btn = self.wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "button[type='submit']")))

        self.assertTrue(user_box.is_displayed() and pass_box.is_displayed() and submit_btn.is_displayed())
        source = self.driver.page_source
        self.assertNotIn("1-Click Demo Evaluation Profiles", source)
        self.assertNotIn("Log In Now", source)
        self.driver.save_screenshot(str(APP_EVIDENCE / "02_login_page_manual.png"))

    def test_03_empty_login_rejected(self) -> None:
        """TC03: Verify submitting blank username/password triggers client-side validation."""
        self._login("", "")
        error_msg = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, "//*[contains(text(), 'Please enter both username and password')]"))
        )
        self.assertTrue(error_msg.is_displayed())
        self.assertIn("/login", self.driver.current_url)
        self.driver.save_screenshot(str(SEL_EVIDENCE / "03_empty_login_validation.png"))

    def test_04_invalid_credentials_rejected(self) -> None:
        """TC04: Verify invalid password displays authentication error and keeps user on /login."""
        cust_user = os.environ["LWF_CUSTOMER_USER"]
        wrong_pass = os.environ["LWF_INVALID_PASS"]
        self._login(cust_user, wrong_pass)

        error_banner = self.wait.until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, "div.bg-red-50"))
        )
        self.assertTrue(len(error_banner.text.strip()) > 0)
        self.assertIn("/login", self.driver.current_url)
        self.driver.save_screenshot(str(SEL_EVIDENCE / "04_invalid_credentials_rejected.png"))

    def test_05_valid_customer_login_and_dashboard(self) -> None:
        """TC05: Verify customer login redirects to /customer/dashboard with workspace content."""
        self._login(os.environ["LWF_CUSTOMER_USER"], os.environ["LWF_CUSTOMER_PASS"])
        self.wait.until(EC.url_contains("/customer/dashboard"))
        welcome = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, "//h1[contains(text(), 'Welcome back')]"))
        )
        self.assertTrue(welcome.is_displayed())
        self.driver.save_screenshot(str(APP_EVIDENCE / "05_customer_dashboard.png"))
        self._logout()

    def test_06_worker_discovery_search_and_filter(self) -> None:
        """TC06: Verify searching workers in Hubli (Plumbing + Vidyanagar) renders real MySQL worker cards."""
        self.driver.get(f"{self.base_url}/workers")
        self.wait.until(EC.visibility_of_element_located((By.XPATH, "//h1[contains(text(), 'Discover Local Professionals')]")))

        selects = self.wait.until(lambda d: d.find_elements(By.TAG_NAME, "select"))
        self.assertGreaterEqual(len(selects), 2, "Category and Locality filters not found")
        Select(selects[0]).select_by_value("plumbing")
        Select(selects[1]).select_by_value("Vidyanagar")

        worker_card = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, "//*[contains(text(), 'Rajesh Kumar')]"))
        )
        self.assertTrue(worker_card.is_displayed())
        self.driver.save_screenshot(str(SEL_EVIDENCE / "06_worker_discovery_filtered.png"))

    def test_07_valid_worker_login_and_dashboard(self) -> None:
        """TC07: Verify worker login redirects to /worker/dashboard with booking portal."""
        self._login(os.environ["LWF_WORKER_USER"], os.environ["LWF_WORKER_PASS"])
        self.wait.until(EC.url_contains("/worker/dashboard"))
        heading = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, "//h1[contains(., 'Welcome')]"))
        )
        self.assertIn("Welcome", heading.text)
        self.driver.save_screenshot(str(APP_EVIDENCE / "07_worker_dashboard.png"))
        self._logout()

    def test_08_valid_admin_login_and_dashboard(self) -> None:
        """TC08: Verify admin login redirects to /admin/dashboard with live MySQL metrics."""
        self._login(os.environ["LWF_ADMIN_USER"], os.environ["LWF_ADMIN_PASS"])
        self.wait.until(EC.url_contains("/admin/dashboard"))
        heading = self.wait.until(
            EC.visibility_of_element_located((By.XPATH, "//h1[contains(text(), 'Platform Operations Dashboard')]"))
        )
        self.assertTrue(heading.is_displayed())
        self.wait.until(
            EC.visibility_of_element_located((By.XPATH, "//*[contains(text(), 'Registered Customers')]"))
        )
        self.driver.save_screenshot(str(APP_EVIDENCE / "08_admin_dashboard.png"))
        self._logout()


if __name__ == "__main__":
    unittest.main(verbosity=2)
