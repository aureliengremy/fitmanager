import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { SetLogger, CompletedSet } from '@/components/features/workout/SetLogger'

// weightStep returns 2.5 for kg, 5 for lbs
const KG_STEP = 2.5
const LBS_STEP = 5

describe('SetLogger', () => {
  const defaultProps = {
    setNumber: 1,
    totalSets: 3,
    targetReps: 10,
    onLog: vi.fn(),
  }

  it('renders set indicator with correct set/total', () => {
    render(<SetLogger {...defaultProps} />)
    expect(screen.getByText('setLogger.setOf')).toBeInTheDocument()
    expect(screen.getByText('setLogger.targetReps')).toBeInTheDocument()
  })

  it('renders weight and reps labels', () => {
    render(<SetLogger {...defaultProps} />)
    expect(screen.getByText('setLogger.weight')).toBeInTheDocument()
    expect(screen.getByText('setLogger.reps')).toBeInTheDocument()
  })

  it('renders log button', () => {
    render(<SetLogger {...defaultProps} />)
    expect(screen.getByText('setLogger.logSet')).toBeInTheDocument()
  })

  it('shows unit label (kg) in weight input area', () => {
    render(<SetLogger {...defaultProps} />)
    expect(screen.getByText('units.kg')).toBeInTheDocument()
  })

  it('shows unit label (lbs) when unit is lbs', () => {
    render(<SetLogger {...defaultProps} unit="lbs" />)
    expect(screen.getByText('units.lbs')).toBeInTheDocument()
  })

  it('initializes weight from previousWeight prop', () => {
    render(<SetLogger {...defaultProps} previousWeight={60} />)
    const weightInput = screen.getAllByRole('spinbutton')[0]
    expect(weightInput).toHaveValue(60)
  })

  it('initializes weight empty when previousWeight is null', () => {
    render(<SetLogger {...defaultProps} previousWeight={null} />)
    const weightInput = screen.getAllByRole('spinbutton')[0]
    expect(weightInput).toHaveValue(null)
  })

  it('initializes reps from targetReps', () => {
    render(<SetLogger {...defaultProps} targetReps={12} />)
    const repsInput = screen.getAllByRole('spinbutton')[1]
    expect(repsInput).toHaveValue(12)
  })

  describe('weight adjustment buttons (kg, step=2.5)', () => {
    it('increments weight by 2.5 when + is clicked', async () => {
      render(<SetLogger {...defaultProps} previousWeight={50} />)
      const plusButton = screen.getByRole('button', { name: `+${KG_STEP}` })
      await userEvent.click(plusButton)
      const weightInput = screen.getAllByRole('spinbutton')[0]
      expect(weightInput).toHaveValue(52.5)
    })

    it('decrements weight by 2.5 when - is clicked', async () => {
      render(<SetLogger {...defaultProps} previousWeight={50} />)
      const minusButton = screen.getByRole('button', { name: `-${KG_STEP}` })
      await userEvent.click(minusButton)
      const weightInput = screen.getAllByRole('spinbutton')[0]
      expect(weightInput).toHaveValue(47.5)
    })

    it('does not go below 0 when decrementing weight', async () => {
      render(<SetLogger {...defaultProps} previousWeight={1} />)
      const minusButton = screen.getByRole('button', { name: `-${KG_STEP}` })
      await userEvent.click(minusButton)
      const weightInput = screen.getAllByRole('spinbutton')[0]
      expect(weightInput).toHaveValue(0)
    })

    it('increments from 0 when no previous weight', async () => {
      render(<SetLogger {...defaultProps} />)
      const plusButton = screen.getByRole('button', { name: `+${KG_STEP}` })
      await userEvent.click(plusButton)
      const weightInput = screen.getAllByRole('spinbutton')[0]
      expect(weightInput).toHaveValue(KG_STEP)
    })
  })

  describe('weight adjustment buttons (lbs, step=5)', () => {
    it('increments weight by 5 when unit is lbs', async () => {
      render(<SetLogger {...defaultProps} previousWeight={50} unit="lbs" />)
      const plusButton = screen.getByRole('button', { name: `+${LBS_STEP}` })
      await userEvent.click(plusButton)
      const weightInput = screen.getAllByRole('spinbutton')[0]
      expect(weightInput).toHaveValue(55)
    })
  })

  describe('reps adjustment buttons', () => {
    it('increments reps by 1 when + is clicked', async () => {
      render(<SetLogger {...defaultProps} targetReps={10} />)
      const buttons = screen.getAllByRole('button', { name: '+1' })
      await userEvent.click(buttons[0])
      const repsInput = screen.getAllByRole('spinbutton')[1]
      expect(repsInput).toHaveValue(11)
    })

    it('decrements reps by 1 when - is clicked', async () => {
      render(<SetLogger {...defaultProps} targetReps={10} />)
      const buttons = screen.getAllByRole('button', { name: '-1' })
      await userEvent.click(buttons[0])
      const repsInput = screen.getAllByRole('spinbutton')[1]
      expect(repsInput).toHaveValue(9)
    })

    it('does not go below 1 when decrementing reps', async () => {
      render(<SetLogger {...defaultProps} targetReps={1} />)
      const buttons = screen.getAllByRole('button', { name: '-1' })
      await userEvent.click(buttons[0])
      const repsInput = screen.getAllByRole('spinbutton')[1]
      expect(repsInput).toHaveValue(1)
    })
  })

  describe('log submission', () => {
    it('calls onLog with weight and reps when log button is clicked', async () => {
      const onLog = vi.fn()
      render(<SetLogger {...defaultProps} previousWeight={60} onLog={onLog} />)
      const logButton = screen.getByText('setLogger.logSet')
      await userEvent.click(logButton)
      expect(onLog).toHaveBeenCalledWith(60, 10)
    })

    it('calls onLog with null weight when no weight entered', async () => {
      const onLog = vi.fn()
      render(<SetLogger {...defaultProps} onLog={onLog} />)
      const logButton = screen.getByText('setLogger.logSet')
      await userEvent.click(logButton)
      expect(onLog).toHaveBeenCalledWith(null, 10)
    })

    it('calls onLog with adjusted values after button clicks', async () => {
      const onLog = vi.fn()
      render(<SetLogger {...defaultProps} previousWeight={50} targetReps={8} onLog={onLog} />)

      // Adjust weight +2.5 and reps +1
      await userEvent.click(screen.getByRole('button', { name: `+${KG_STEP}` }))
      await userEvent.click(screen.getAllByRole('button', { name: '+1' })[0])

      const logButton = screen.getByText('setLogger.logSet')
      await userEvent.click(logButton)
      expect(onLog).toHaveBeenCalledWith(52.5, 9)
    })
  })

  describe('isLogging state', () => {
    it('disables all buttons when isLogging is true', () => {
      render(<SetLogger {...defaultProps} isLogging={true} />)
      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button).toBeDisabled()
      })
    })

    it('disables inputs when isLogging is true', () => {
      render(<SetLogger {...defaultProps} isLogging={true} />)
      const inputs = screen.getAllByRole('spinbutton')
      inputs.forEach((input) => {
        expect(input).toBeDisabled()
      })
    })

    it('shows logging text when isLogging is true', () => {
      render(<SetLogger {...defaultProps} isLogging={true} />)
      expect(screen.getByText('setLogger.logging')).toBeInTheDocument()
    })
  })
})

describe('CompletedSet', () => {
  const defaultProps = {
    setNumber: 1,
    weight: 60,
    reps: 10,
    onEdit: vi.fn(),
  }

  it('renders set number', () => {
    render(<CompletedSet {...defaultProps} />)
    expect(screen.getByText('setLogger.setNumber')).toBeInTheDocument()
  })

  it('displays weight and reps for weighted sets', () => {
    render(<CompletedSet {...defaultProps} />)
    expect(screen.getByText('60 units.kg × 10')).toBeInTheDocument()
  })

  it('displays weight with lbs unit', () => {
    render(<CompletedSet {...defaultProps} unit="lbs" />)
    expect(screen.getByText('60 units.lbs × 10')).toBeInTheDocument()
  })

  it('displays reps only when weight is null', () => {
    render(<CompletedSet {...defaultProps} weight={null} />)
    expect(screen.getByText('10 setLogger.repsOnly')).toBeInTheDocument()
  })

  it('calls onEdit when clicked', async () => {
    const onEdit = vi.fn()
    render(<CompletedSet {...defaultProps} onEdit={onEdit} />)
    const button = screen.getByRole('button')
    await userEvent.click(button)
    expect(onEdit).toHaveBeenCalledTimes(1)
  })
})
