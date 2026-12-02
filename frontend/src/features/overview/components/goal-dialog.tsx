'use client';

import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import { updateGoalAction } from '../actions/update-goal';

export function GoalDialogTrigger({ currentGoalCents }: { currentGoalCents: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const [goalVal, setGoalVal] = useState('');
  const [goalErr, setGoalErr] = useState('');
  const [pending, setPending] = useState<'save' | 'remove' | null>(null);
  const { toast } = useDialogs();

  const openModal = () => {
    setGoalErr('');
    setPending(null);
    setGoalVal(currentGoalCents ? String(Math.round(currentGoalCents / 100)) : '');
    setIsOpen(true);
  };

  const saveGoal = async (val: string, kind: 'save' | 'remove') => {
    if (pending) return;
    setPending(kind);
    try {
      const res = await updateGoalAction({ goal: val });
      if (!res.success) {
        setGoalErr(res.error);
        return;
      }
      setIsOpen(false);
      toast(val ? 'Goal saved' : 'Goal removed');
    } finally {
      setPending(null);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        label={currentGoalCents ? 'Change goal' : 'Set a goal'}
        onClick={openModal}
      />
      <Dialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open && pending === null) setIsOpen(false);
        }}
        width={440}
        maxHeight="88dvh"
        purpose="form"
        padding={5}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGoal(goalVal, 'save');
          }}
          className="flex flex-col flex-1 min-h-0 gap-4"
        >
          <DialogHeader
            title="Yearly income goal"
            onOpenChange={(open) => {
              if (!open && pending === null) setIsOpen(false);
            }}
          />

          <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
            <VStack gap={4}>
              <TextInput
                label="Take-home goal for the year ($)"
                htmlName="goal"
                size="lg"
                inputMode="decimal"
                autoComplete="off"
                placeholder="30000"
                value={goalVal}
                onChange={setGoalVal}
                hasAutoFocus
              />

              {goalErr ? <Banner status="error" title={goalErr} /> : null}
            </VStack>
          </div>

          <Divider />

          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            {currentGoalCents ? (
              <Button
                type="button"
                variant="destructive"
                label={pending === 'remove' ? 'Removing…' : 'Remove goal'}
                isLoading={pending === 'remove'}
                isDisabled={pending !== null && pending !== 'remove'}
                onClick={() => void saveGoal('', 'remove')}
              />
            ) : (
              <span />
            )}
            <HStack gap={2} wrap="wrap">
              <Button
                type="button"
                variant="secondary"
                label="Cancel"
                isDisabled={pending !== null}
                onClick={() => setIsOpen(false)}
              />
              <Button
                type="submit"
                variant="primary"
                label={pending === 'save' ? 'Saving…' : 'Save goal'}
                isLoading={pending === 'save'}
                isDisabled={pending !== null && pending !== 'save'}
              />
            </HStack>
          </HStack>
        </form>
      </Dialog>
    </>
  );
}
