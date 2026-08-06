/** @jest-environment jsdom */
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReplyCard } from './ReplyCard';

describe('ReplyCard', () => {
  it('renders skeleton when loading with no text', () => {
    render(<ReplyCard slot="L1" label="L1 试探" text="" loading onChoose={() => {}} />);
    expect(screen.getByTestId('card-L1')).toBeDisabled();
  });
  it('fires onChoose and shows toast when clicked', () => {
    const onChoose = jest.fn();
    render(<ReplyCard slot="L2" label="L2 共鸣" text="共鸣句" loading={false} onChoose={onChoose} />);
    fireEvent.click(screen.getByTestId('card-L2'));
    expect(onChoose).toHaveBeenCalledWith('共鸣句');
    expect(screen.getByText('已复制,去发给他/她')).toBeTruthy();
  });
});
