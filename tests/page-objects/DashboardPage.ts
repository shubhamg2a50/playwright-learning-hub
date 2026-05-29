import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;

  // Form Section Locators
  readonly usernameInput: Locator;
  readonly emailInput: Locator;
  readonly experienceSelect: Locator;
  readonly subscribeCheckbox: Locator;
  readonly submitButton: Locator;
  readonly successAlert: Locator;
  readonly profilesHistory: Locator;
  readonly usernameError: Locator;
  readonly emailError: Locator;

  // Kanban Board Locators
  readonly taskInput: Locator;
  readonly addTaskButton: Locator;
  readonly asyncSpinner: Locator;
  readonly backlogList: Locator;
  readonly doneList: Locator;
  readonly backlogCount: Locator;
  readonly doneCount: Locator;

  // API Integration Locators
  readonly fetchUserButton: Locator;
  readonly triggerErrorButton: Locator;
  readonly apiLoader: Locator;
  readonly userDetailsCard: Locator;
  readonly userNameText: Locator;
  readonly userEmailText: Locator;
  readonly userCompanyText: Locator;
  readonly userCityText: Locator;
  readonly apiErrorAlert: Locator;
  readonly apiErrorCodeText: Locator;

  // Modals & Advanced Section Locators
  readonly nativeAlertBtn: Locator;
  readonly nativeConfirmBtn: Locator;
  readonly nativePromptBtn: Locator;
  readonly dialogResult: Locator;
  readonly customModal: Locator;
  readonly customModalConfirmBtn: Locator;
  
  // Theme & Cookie Locators
  readonly themeToggle: Locator;
  readonly themeStatus: Locator;
  readonly cookieSetBtn: Locator;
  readonly cookieClearBtn: Locator;
  readonly cookieStatus: Locator;

  // Link Locators
  readonly openTabLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Form mappings
    this.usernameInput = page.locator('#username');
    this.emailInput = page.locator('#email');
    this.experienceSelect = page.locator('#experience');
    this.subscribeCheckbox = page.locator('#subscribe');
    this.submitButton = page.locator('#submit-btn');
    this.successAlert = page.locator('#form-success');
    this.profilesHistory = page.locator('#profiles-history');
    this.usernameError = page.locator('#username-error');
    this.emailError = page.locator('#email-error');

    // Kanban mappings
    this.taskInput = page.locator('#task-input');
    this.addTaskButton = page.locator('#add-task-btn');
    this.asyncSpinner = page.locator('#async-spinner');
    this.backlogList = page.locator('#list-backlog');
    this.doneList = page.locator('#list-done');
    this.backlogCount = page.locator('#count-backlog');
    this.doneCount = page.locator('#count-done');

    // API mappings
    this.fetchUserButton = page.locator('#fetch-user-btn');
    this.triggerErrorButton = page.locator('#trigger-error-btn');
    this.apiLoader = page.locator('#api-loader');
    this.userDetailsCard = page.locator('#user-details-card');
    this.userNameText = page.locator('#user-name');
    this.userEmailText = page.locator('#user-email');
    this.userCompanyText = page.locator('#user-company');
    this.userCityText = page.locator('#user-city');
    this.apiErrorAlert = page.locator('#api-error-alert');
    this.apiErrorCodeText = page.locator('#error-code');

    // Dialog & Custom Modal mappings
    this.nativeAlertBtn = page.locator('#alert-btn');
    this.nativeConfirmBtn = page.locator('#confirm-btn');
    this.nativePromptBtn = page.locator('#prompt-btn');
    this.dialogResult = page.locator('#dialog-result');
    this.customModal = page.locator('#custom-modal');
    this.customModalConfirmBtn = page.locator('#modal-confirm-btn');

    // Theme & Cookie mappings
    this.themeToggle = page.locator('#theme-toggle');
    this.themeStatus = page.locator('#theme-status');
    this.cookieSetBtn = page.locator('#cookie-set-btn');
    this.cookieClearBtn = page.locator('#cookie-clear-btn');
    this.cookieStatus = page.locator('#cookie-status');

    // Links
    this.openTabLink = page.locator('#open-tab-link');
  }

  /**
   * Navigates to the local Apex QA Dashboard.
   */
  async goto() {
    await this.page.goto('/');
  }

  /**
   * Standard helper method to fill out profile details and submit the form.
   */
  async saveProfile(username: string, email: string, experience?: string, subscribe: boolean = false) {
    await this.usernameInput.fill(username);
    await this.emailInput.fill(email);
    
    if (experience) {
      await this.experienceSelect.selectOption(experience);
    }
    
    if (subscribe) {
      await this.subscribeCheckbox.check();
    } else {
      await this.subscribeCheckbox.uncheck();
    }

    await this.submitButton.click();
  }

  /**
   * Adds a task to the backlog.
   * Demonstrates waiting for dynamic network/loading elements in Playwright.
   */
  async addTask(taskName: string) {
    await this.taskInput.fill(taskName);
    await this.addTaskButton.click();

    // Verify spinner becomes visible
    await expect(this.asyncSpinner).toBeVisible();

    // Wait for the spinner to disappear (demonstrating dynamic waits)
    await expect(this.asyncSpinner).toBeHidden();
  }

  /**
   * Toggles the light/dark dashboard theme.
   */
  async toggleTheme() {
    await this.themeToggle.click();
  }
}
