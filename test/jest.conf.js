module.exports = {
    verbose: true,
    testEnvironment: "jsdom",
    rootDir: __dirname,
    moduleFileExtensions: [
        "ts",
        "js"
    ],
    transform: {
        '^.+\\.tsx?$': '@swc/jest',
        '^.+\\.(scss|css)$': "jest-css-modules-transform"
    },
    testRegex: '(/__tests__/.*|(\\.|/)(test|spec))\\.(jsx?|tsx?)$',
    setupFiles: ["jest-localstorage-mock"]
};
