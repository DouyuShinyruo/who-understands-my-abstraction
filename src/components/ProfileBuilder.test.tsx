/** @jest-environment jsdom */
import { describe, it, expect } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProfileBuilder } from './ProfileBuilder';
import { api } from '@/lib/client/apiClient';

jest.mock('@/lib/client/apiClient', () => ({ api: { extractTags: jest.fn(async () => ['投行', '焦虑']) } }));

describe('ProfileBuilder', () => {
  it('fills tags after extract', async () => {
    const onChange = jest.fn();
    render(<ProfileBuilder value={{ tags: [] }} onChange={onChange} />);
    fireEvent.change(screen.getByTestId('raw-input'), { target: { value: '某简介' } });
    fireEvent.click(screen.getByTestId('extract-btn'));
    await waitFor(() => expect(api.extractTags).toHaveBeenCalledWith('某简介'));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ tags: ['投行', '焦虑'], rawText: '某简介' }));
  });
});
