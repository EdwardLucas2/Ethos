import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../button';
import { colors } from '@/constants/theme';

describe('Button', () => {
    it('renders the label', async () => {
        await render(<Button label="CONTINUE" testID="btn" />);
        expect(screen.getByText('CONTINUE')).toBeTruthy();
    });

    it('calls onPress when tapped', async () => {
        const onPress = jest.fn();
        await render(<Button label="GO" onPress={onPress} testID="btn" />);
        await fireEvent.press(screen.getByTestId('btn'));
        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('does not call onPress when disabled', async () => {
        const onPress = jest.fn();
        await render(<Button label="GO" onPress={onPress} disabled testID="btn" />);
        await fireEvent.press(screen.getByTestId('btn'));
        expect(onPress).not.toHaveBeenCalled();
    });

    it('does not call onPress when loading', async () => {
        const onPress = jest.fn();
        await render(<Button label="GO" onPress={onPress} loading testID="btn" />);
        await fireEvent.press(screen.getByTestId('btn'));
        expect(onPress).not.toHaveBeenCalled();
    });

    it('hides the label and shows a spinner when loading', async () => {
        await render(<Button label="GO" loading testID="btn" />);
        expect(screen.queryByText('GO')).toBeNull();
    });

    it('shows the arrow when showArrow is true', async () => {
        await render(<Button label="NEXT" showArrow />);
        expect(screen.getByText('→')).toBeTruthy();
    });

    it('does not show the arrow by default', async () => {
        await render(<Button label="NEXT" />);
        expect(screen.queryByText('→')).toBeNull();
    });

    it('uses white text on blue background', async () => {
        await render(<Button label="GO" backgroundColor={colors.blue} testID="btn" />);
        expect(screen.getByText('GO')).toHaveStyle({ color: colors.surfaceRaised });
    });

    it('uses ink text on yellow background', async () => {
        await render(<Button label="GO" backgroundColor={colors.yellow} testID="btn" />);
        expect(screen.getByText('GO')).toHaveStyle({ color: colors.ink });
    });
});
