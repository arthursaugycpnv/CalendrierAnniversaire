import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        environment: 'node',
        include: ['__tests__/**/*.test.js'],
        env: { JWT_SECRET: 'imasecret' },
        coverage: {
            include: ['db/**', 'routes/**', 'utils/**'],
        },
    },
})