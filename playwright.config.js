import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./test/ui',timeout:30000,workers:1,use:{baseURL:'http://localhost:4173',channel:'msedge',headless:true},reporter:'list',outputDir:'artifacts/ui-results'});
