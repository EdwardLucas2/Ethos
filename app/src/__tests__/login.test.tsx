import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import LoginScreen from '@/app/(auth)/login';
import { AuthError, signIn } from '@/src/services/auth';

// ─── Setup ────────────────────────────────────────────────────────────────────

import { useAuth } from '@/src/context/AuthContext';

// ─── Module mocks ─────────────────────────────────────────────────────────────

// Keep AuthError real so we can throw it; mock only the API functions.
jest.mock('@/src/services/auth', () => ({
    ...jest.requireActual('@/src/services/auth'),
    signIn: jest.fn(),
}));

const mockRefreshSession = jest.fn();
const mockReplace = jest.fn();
jest.mock('@/src/context/AuthContext', () => ({
    useAuth: jest.fn(),
}));

jest.mock('expo-router', () => {
    const React = require('react');
    const { View } = require('react-native');
    return {
        Link: ({
            children,
            testID,
        }: {
            children: React.ReactNode;
            testID?: string;
            href?: unknown;
        }) => React.createElement(View, { testID }, children),
        useRouter: () => ({ replace: mockReplace }),
    };
});

beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
        refreshSession: mockRefreshSession,
        session: null,
        isLoading: false,
        signOut: jest.fn(),
    });
    (jest.mocked(signIn) as jest.Mock).mockResolvedValue(undefined);
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('LoginScreen', () => {
    it('renders email input, password input and submit button', async () => {
        await render(<LoginScreen />);
        expect(screen.getByTestId('email-input')).toBeTruthy();
        expect(screen.getByTestId('password-input')).toBeTruthy();
        expect(screen.getByTestId('submit-button')).toBeTruthy();
    });

    it('shows the sign-up navigation link', async () => {
        await render(<LoginScreen />);
        expect(screen.getByTestId('signup-link')).toBeTruthy();
    });

    it('shows a validation error when fields are empty', async () => {
        await render(<LoginScreen />);

        await fireEvent.press(screen.getByTestId('submit-button'));

        await waitFor(() => {
            expect(screen.getByText('PLEASE ENTER YOUR EMAIL AND PASSWORD.')).toBeTruthy();
        });
        expect(signIn).not.toHaveBeenCalled();
    });

    it('shows a validation error when only email is filled', async () => {
        await render(<LoginScreen />);

        await fireEvent.changeText(screen.getByTestId('email-input'), 'test@example.com');
        await fireEvent.press(screen.getByTestId('submit-button'));

        await waitFor(() => {
            expect(screen.getByText('PLEASE ENTER YOUR EMAIL AND PASSWORD.')).toBeTruthy();
        });
        expect(signIn).not.toHaveBeenCalled();
    });

    it('shows the API error message for wrong credentials', async () => {
        jest.mocked(signIn).mockRejectedValue(
            new AuthError('Invalid email or password', 'WRONG_CREDENTIALS')
        );

        await render(<LoginScreen />);
        await fireEvent.changeText(screen.getByTestId('email-input'), 'test@example.com');
        await fireEvent.changeText(screen.getByTestId('password-input'), 'wrongpassword');
        await fireEvent.press(screen.getByTestId('submit-button'));

        await waitFor(() => {
            expect(screen.getByText('INVALID EMAIL OR PASSWORD')).toBeTruthy();
        });
        expect(mockRefreshSession).not.toHaveBeenCalled();
    });

    it('submits successfully when email has leading/trailing whitespace', async () => {
        await render(<LoginScreen />);
        await fireEvent.changeText(screen.getByTestId('email-input'), '  test@example.com  ');
        await fireEvent.changeText(screen.getByTestId('password-input'), 'password123');
        await fireEvent.press(screen.getByTestId('submit-button'));

        await waitFor(() => {
            expect(screen.queryByTestId('alert-message')).toBeNull();
        });
    });

    it('completes the loading state after a successful login', async () => {
        await render(<LoginScreen />);
        await fireEvent.changeText(screen.getByTestId('email-input'), 'test@example.com');
        await fireEvent.changeText(screen.getByTestId('password-input'), 'password123');
        await fireEvent.press(screen.getByTestId('submit-button'));

        await waitFor(() => {
            expect(screen.getByText('CONTINUE')).toBeTruthy();
        });
    });

    it('navigates to sign-up when the header SIGN UP button is pressed', async () => {
        await render(<LoginScreen />);
        await fireEvent.press(screen.getByTestId('header-signup-button'));
        expect(mockReplace).toHaveBeenCalledWith('/sign-up');
    });
});
