import { Page, Locator, expect } from '@playwright/test';

export class ProfilePage {
    private readonly page: Page;
    private readonly usernameInput: Locator;
    private readonly emailInput: Locator;
    private readonly experienceDropdown: Locator;
    private readonly submitButton: Locator;
    private readonly successAlert: Locator;

    constructor(page: Page) {
        this.page = page;
        // All web elements are consolidated here in one single maintainable index list
        this.usernameInput = page.locator('#username');
        this.emailInput = page.locator('#email');
        this.experienceDropdown = page.locator('#experience');
        this.submitButton = page.locator('#submit-btn');
        this.successAlert = page.locator('#form-success');
    }

    /** Navigates directly to the profile dashboard landing route */
    async load() {
        await this.page.goto('/');
    }

    /** Handles abstract input actions into UI controls */
    async fillProfileForm(username: string, email: string, experience: string) {
        await this.usernameInput.fill(username);
        await this.emailInput.fill(email);
        await this.experienceDropdown.selectOption(experience);
    }

    /** Dispatches form submit request event */
    async submitForm() {
        await this.submitButton.click();
    }

    /** Verifies that the success layout element rendered safely to the viewer */
    async verifySuccessBanner() {
        await expect(this.successAlert).toBeVisible();
    }
}