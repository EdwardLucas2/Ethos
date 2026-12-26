import { fireEvent, render, screen } from '@testing-library/react-native';
import { TextButton } from '../text-button';

describe('TextButton', () => {
    it('renders the label', async () => {
        await render(<TextButton label="SIGN UP" testID="btn" />);
        expect(screen.getByText('SIGN UP')).toBeTruthy();
    });

    it('calls onPress when tapped', async () => {
        const onPress = jest.fn();
        await render(<TextButton label="GO" onPress={onPress} testID="btn" />);
        await fireEvent.press(screen.getByTestId('btn'));
        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('does not call onPress when disabled', async () => {
        const onPress = jest.fn();
        await render(<TextButton label="GO" onPress={onPress} disabled testID="btn" />);
        await fireEvent.press(screen.getByTestId('btn'));
        expect(onPress).not.toHaveBeenCalled();
    });
});
