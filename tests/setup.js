import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// jsdom <dialog> penceresini açıp kapatmayı desteklemez; gerçek davranış tarayıcıda doğrulanır.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false;
};

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);
