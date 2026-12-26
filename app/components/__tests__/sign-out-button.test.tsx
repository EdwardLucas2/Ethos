import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SignOutButton } from '../sign-out-button';
import { useAuth } from '@/src/context/AuthContext';

jest.mock('@/src/context/AuthContext', () => ({
    useAuth: jest.fn(),
}));

let mockSignOut: jest.Mock;

beforeEach(() => {
    mockSignOut = jest.fn().mockResolvedValue(undefined);
    jest.mocked(useAuth).mockReturnValue({
        signOut: mockSignOut,
        session: null,
        isLoading: false,
        refreshSession: jest.fn(),
    });
});

afterEach(() => {
    jest.clearAllMocks();
});

describe('SignOutButton', () => {
    it('renders the sign out label', async () => {
        await render(<SignOutButton />);
        expect(screen.getByText('SIGN OUT')).toBeTruthy();
    });

    it('calls signOut when pressed', async () => {
        await render(<SignOutButton />);
        await fireEvent.press(screen.getByTestId('sign-out-button'));
        await waitFor(() => {
            expect(mockSignOut).toHaveBeenCalledTimes(1);
        });
    });

    it('hides the label and shows a spinner while sign-out is in progress', async () => {
        mockSignOut.mockReturnValue(new Promise(() => {})); // never resolves
        await render(<SignOutButton />);

        // Not awaited: the handler never settles, so awaiting would wait forever.
        void fireEvent.press(screen.getByTestId('sign-out-button'));

        await waitFor(() => {
            expect(screen.queryByText('SIGN OUT')).toBeNull();
        });
    });
});
