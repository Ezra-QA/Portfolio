import { defineConfig } from 'allure';

export default defineConfig({
  name: 'saucedemo UI Automation',
  output: './reports/allure-report',
  plugins: {
    awesome: { options: { singleFile: false, reportLanguage: 'en' } },
  },
});
