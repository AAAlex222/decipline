import { Picker, Switch, Text, View, Input } from '@tarojs/components'
import { useState, type ReactNode } from 'react'
import type { HabitEditorDraft, HabitEditorGroupOption } from '../../shared/ui/detail'
import { COLOR_OPTIONS, ICON_OPTIONS } from '../../shared/ui/detail'
import { Icon } from '@/shared/ui/icon'
import IconPicker from './icon-picker'
import ColorPicker from './color-picker'
import WeekdayPicker from './weekday-picker'
import './HabitEditorView.scss'

interface HabitEditorViewProps {
  draft: HabitEditorDraft
  groups: HabitEditorGroupOption[]
  onChange?: (patch: Partial<HabitEditorDraft>) => void
  onBack?: () => void
  onSave?: () => void
  onCreateGroup?: (name: string) => void
  onRenameGroup?: (groupId: string, name: string) => void
  onDeleteGroup?: (groupId: string) => void
}

function Section({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <View className="habit-editor__section">
      <View className="habit-editor__section-head">
        <Text className="habit-editor__section-title">{title}</Text>
      </View>
      {children}
    </View>
  )
}

function PillRow({
  value,
  options,
  onChange,
}: {
  value: string
  options: Array<{ value: string; label: string }>
  onChange?: (value: string) => void
}) {
  return (
    <View className="habit-editor__pill-row">
      {options.map((option) => (
        <View
          key={option.value}
          className={`habit-editor__pill ${value === option.value ? 'is-active' : ''}`}
          onClick={() => onChange?.(option.value)}
        >
          <Text className="habit-editor__pill-text">{option.label}</Text>
        </View>
      ))}
    </View>
  )
}

function GroupManager({
  groups,
  selectedGroupId,
  onSelectGroup,
  onCreateGroup,
  onRenameGroup,
  onDeleteGroup,
}: {
  groups: HabitEditorGroupOption[]
  selectedGroupId: string
  onSelectGroup?: (value: string) => void
  onCreateGroup?: (value: string) => void
  onRenameGroup?: (groupId: string, value: string) => void
  onDeleteGroup?: (groupId: string) => void
}) {
  const [groupName, setGroupName] = useState('')
  const canDelete = groups.length > 1

  return (
    <View className="habit-editor__group-manager">
      <View className="habit-editor__group-create">
        <Input
          className="habit-editor__group-create-input"
          value={groupName}
          placeholder="新组"
          onInput={(event) => setGroupName(event.detail.value)}
          onConfirm={() => {
            const value = groupName.trim()
            if (!value) return
            onCreateGroup?.(value)
            setGroupName('')
          }}
        />
        <View
          className="habit-editor__group-create-btn"
          onClick={() => {
            const value = groupName.trim()
            if (!value) return
            onCreateGroup?.(value)
            setGroupName('')
          }}
        >
          <Icon iconKey="plus" color="#fff" size={16} className="habit-editor__group-create-icon" />
        </View>
      </View>

      <View className="habit-editor__group-pill-box">
        <PillRow value={selectedGroupId} options={groups} onChange={onSelectGroup} />
      </View>

      <View className="habit-editor__group-list">
        {groups.map((group) => (
          <View
            key={group.value}
            className={`habit-editor__group-row ${selectedGroupId === group.value ? 'is-active' : ''}`}
          >
            <Input
              className="habit-editor__group-row-input"
              value={group.label}
              onInput={(event) => onRenameGroup?.(group.value, event.detail.value)}
            />
            {canDelete ? (
              <View
                className="habit-editor__group-row-delete"
                onClick={() => onDeleteGroup?.(group.value)}
              >
                <Icon iconKey="trash" size={15} className="habit-editor__group-row-delete-icon" />
              </View>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  )
}

export default function HabitEditorView({
  draft,
  groups,
  onChange,
  onBack,
  onSave,
  onCreateGroup,
  onRenameGroup,
  onDeleteGroup,
}: HabitEditorViewProps) {
  const modeOptions = [
    { value: 'binary', label: '完成' },
    { value: 'count', label: '次数' },
    { value: 'quantity', label: '数量' },
    { value: 'duration', label: '时长' },
  ]

  const cycleOptions = [
    { value: 'day', label: '天' },
    { value: 'week', label: '周' },
    { value: 'month', label: '月' },
  ]

  return (
      <View className="habit-editor">
      <View className="habit-editor__topbar">
        <View className="habit-editor__topbar-btn habit-editor__topbar-btn--back" onClick={onBack} data-testid="habit-editor-back">
          <Icon iconKey="chevron-left" size={36} className="habit-editor__topbar-btn-icon" />
        </View>
        <View className="habit-editor__topbar-btn habit-editor__topbar-btn--primary" onClick={onSave} data-testid="habit-editor-save">
          <Icon iconKey="check" color="#fff" size={18} className="habit-editor__topbar-btn-icon habit-editor__topbar-btn-icon--light" />
        </View>
      </View>

      <View className="habit-editor__preview-card">
        <View className="habit-editor__preview-line">
          <View className="habit-editor__preview-icon" style={{ background: COLOR_OPTIONS.find((item) => item.token === draft.colorToken)?.softHex ?? '#FFF1E7' }}>
            <Icon iconKey={draft.iconKey} color={COLOR_OPTIONS.find((item) => item.token === draft.colorToken)?.deepHex ?? '#D96A0F'} size={24} className="habit-editor__preview-icon-image" />
          </View>
          {draft.name ? (
            <View className="habit-editor__preview-copy">
              <Text className="habit-editor__preview-name">{draft.name}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <Section title="基础">
        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">名称</Text>
          <Input
            className="habit-editor__field-input"
            data-testid="habit-editor-name-input"
            value={draft.name}
            onInput={(event) => onChange?.({ name: event.detail.value })}
          />
        </View>

        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">图标</Text>
          <IconPicker value={draft.iconKey} options={ICON_OPTIONS} onChange={(value) => onChange?.({ iconKey: value })} />
        </View>

        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">颜色</Text>
          <ColorPicker value={draft.colorToken} options={COLOR_OPTIONS} onChange={(value) => onChange?.({ colorToken: value })} />
        </View>
      </Section>

      <Section title="分组">
        <View className="habit-editor__field">
          <PillRow value={draft.groupId} options={groups} onChange={(value) => onChange?.({ groupId: value })} />
        </View>

        <GroupManager
          groups={groups}
          selectedGroupId={draft.groupId}
          onSelectGroup={(value) => onChange?.({ groupId: value })}
          onCreateGroup={onCreateGroup}
          onRenameGroup={onRenameGroup}
          onDeleteGroup={onDeleteGroup}
        />
      </Section>

      <Section title="目标">
        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">类型</Text>
          <PillRow value={draft.mode} options={modeOptions} onChange={(value) => onChange?.({ mode: value as HabitEditorDraft['mode'] })} />
        </View>

        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">要坚持一天还是一周还是一个月</Text>
          <PillRow value={draft.targetCycle} options={cycleOptions} onChange={(value) => onChange?.({ targetCycle: value as HabitEditorDraft['targetCycle'] })} />
        </View>

        <View className="habit-editor__two-col">
          <View className="habit-editor__field">
            <Text className="habit-editor__field-label">目标值</Text>
            <Input
              className="habit-editor__field-input"
              type="number"
              value={String(draft.targetValue)}
              onInput={(event) => onChange?.({ targetValue: Number(event.detail.value || 0) })}
            />
          </View>
          <View className="habit-editor__field">
            <Text className="habit-editor__field-label">步长</Text>
            <Input
              className="habit-editor__field-input"
              type="number"
              value={String(draft.stepValue)}
              onInput={(event) => onChange?.({ stepValue: Number(event.detail.value || 0) })}
            />
          </View>
        </View>

        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">单位</Text>
          <Input
            className="habit-editor__field-input"
            value={draft.unitLabel}
            onInput={(event) => onChange?.({ unitLabel: event.detail.value })}
          />
        </View>

        {draft.targetCycle === 'day' ? (
          <View className="habit-editor__field">
            <Text className="habit-editor__field-label">执行星期</Text>
            <WeekdayPicker value={draft.activeWeekdays} onChange={(value) => onChange?.({ activeWeekdays: value })} />
          </View>
        ) : null}
      </Section>

      <Section title="提醒">
        <View className="habit-editor__reminder-row">
          <View>
            <Text className="habit-editor__field-label">开关</Text>
          </View>
          <Switch checked={draft.reminderEnabled} color="#F98B39" onChange={(event) => onChange?.({ reminderEnabled: event.detail.value })} />
        </View>

        <View className="habit-editor__field">
          <Text className="habit-editor__field-label">时间</Text>
          <Picker
            mode="time"
            value={draft.reminderTime}
            onChange={(event) => onChange?.({ reminderTime: event.detail.value })}
          >
            <View className="habit-editor__picker">
              <Text className="habit-editor__picker-text">{draft.reminderTime || '--:--'}</Text>
            </View>
          </Picker>
        </View>
      </Section>

      <View className="habit-editor__bottom-gap" />
    </View>
  )
}
