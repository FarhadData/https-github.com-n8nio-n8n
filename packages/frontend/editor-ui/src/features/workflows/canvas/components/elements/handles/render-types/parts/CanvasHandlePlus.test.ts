import { fireEvent } from '@testing-library/vue';
import CanvasHandlePlus from './CanvasHandlePlus.vue';
import { createComponentRenderer } from '@/__tests__/render';
import {
	createCanvasHandleProvide,
	createCanvasProvide,
} from '@/features/workflows/canvas/__tests__/utils';

const renderComponent = createComponentRenderer(CanvasHandlePlus, {
	global: {
		provide: {
			...createCanvasProvide(),
			...createCanvasHandleProvide(),
		},
	},
});

describe('CanvasHandlePlus', () => {
	it('should render with default props', () => {
		const { html } = renderComponent();

		expect(html()).toMatchSnapshot();
	});

	it('should emit click:plus event when plus icon is clicked', async () => {
		const { container, emitted } = renderComponent();
		const plusIcon = container.querySelector('.plus');

		if (!plusIcon) throw new Error('Plus icon not found');

		await fireEvent.click(plusIcon);

		expect(emitted()).toHaveProperty('click:plus');
	});

	it('should apply correct classes based on position prop', () => {
		const positions = ['top', 'right', 'bottom', 'left'] as const;

		positions.forEach((position) => {
			const { container } = renderComponent({
				props: { position },
			});
			const wrapper = container.querySelector('[data-test-id="canvas-handle-plus-wrapper"]');
			const svg = wrapper?.querySelector('svg');
			expect(svg).toHaveClass(position);
		});
	});

	it('should apply correct classes based on status', () => {
		const { container } = renderComponent({
			props: { type: 'success' },
		});

		const wrapper = container.querySelector('[data-test-id="canvas-handle-plus-wrapper"]');
		const svg = wrapper?.querySelector('svg');
		expect(svg).toHaveClass('success');
	});

	it('should render SVG elements correctly', () => {
		const { container } = renderComponent();

		const svg = container.querySelector('svg');
		expect(svg).toBeTruthy();
		expect(svg?.getAttribute('viewBox')).toBe('0 0 70 24');

		const lineSvg = container.querySelector('line');
		expect(lineSvg).toBeTruthy();

		const plusSvg = container.querySelector('.plus');
		expect(plusSvg).toBeTruthy();
	});

	it('should set event blocker CSS variables on container', () => {
		const { container } = renderComponent();

		const containerDiv = container.querySelector(
			'[data-test-id="canvas-handle-plus-wrapper"]',
		) as HTMLElement;

		expect(
			containerDiv.style.getPropertyValue('--canvas-handle-plus--event-blocker--width'),
		).toBeTruthy();
		expect(
			containerDiv.style.getPropertyValue('--canvas-handle-plus--event-blocker--height'),
		).toBeTruthy();
	});

	it('should calculate event blocker CSS variables correctly for different positions', () => {
		const { container: bottomContainer } = renderComponent({
			props: { position: 'bottom', plusSize: 24, lineSize: 46 },
		});

		const { container: rightContainer } = renderComponent({
			props: { position: 'right', plusSize: 24, lineSize: 46 },
		});

		const bottomContainerDiv = bottomContainer.querySelector(
			'[data-test-id="canvas-handle-plus-wrapper"]',
		) as HTMLElement;
		const rightContainerDiv = rightContainer.querySelector(
			'[data-test-id="canvas-handle-plus-wrapper"]',
		) as HTMLElement;

		const bottomWidth = parseInt(
			bottomContainerDiv.style.getPropertyValue('--canvas-handle-plus--event-blocker--width') ??
				'0',
		);
		const bottomHeight = parseInt(
			bottomContainerDiv.style.getPropertyValue('--canvas-handle-plus--event-blocker--height') ??
				'0',
		);
		const rightWidth = parseInt(
			rightContainerDiv.style.getPropertyValue('--canvas-handle-plus--event-blocker--width') ?? '0',
		);
		const rightHeight = parseInt(
			rightContainerDiv.style.getPropertyValue('--canvas-handle-plus--event-blocker--height') ??
				'0',
		);

		expect(bottomWidth).toBeGreaterThan(0);
		expect(bottomHeight).toBeGreaterThan(0);
		expect(rightWidth).toBeGreaterThan(0);
		expect(rightHeight).toBeGreaterThan(0);

		// For bottom position (vertical line), width should be smaller than height
		// For right position (horizontal line), width should be larger than height
		expect(bottomWidth).toBeLessThan(bottomHeight);
		expect(rightWidth).toBeGreaterThan(rightHeight);
	});
});
