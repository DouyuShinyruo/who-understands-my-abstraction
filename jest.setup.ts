import '@testing-library/jest-dom';
// jest-dom v7 splits its type augmentation: the main entry augments the GLOBAL jest.Matchers
// namespace only; tests importing `expect` from '@jest/globals' need this entry to type-check
// jest-dom matchers (toBeDisabled etc.). Its runtime side-effect (expect.extend on the same
// expect singleton) is idempotent with the main entry.
import '@testing-library/jest-dom/jest-globals';
