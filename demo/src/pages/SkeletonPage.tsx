import React, { useState } from 'react';
import { SkeletonAvatar, SkeletonCard, SkeletonTable, SkeletonText, type SkeletonAnimation } from 'omnifeedback';
import { PlaygroundLayout } from '../components/playground/PlaygroundLayout';
import { ConfigWrapper, SelectField } from '../components/playground/FormFields';
import { usePlaygroundStore } from '../stores/playground-store';
import { getSetupCode, getSkeletonCode, type SkeletonShape } from '../lib/code-templates';

export function SkeletonPage(): React.ReactElement {
  const adapterType = usePlaygroundStore((s) => s.adapterType);
  const [shape, setShape] = useState<SkeletonShape>('card');
  const [animation, setAnimation] = useState<SkeletonAnimation>('pulse');

  return (
    <PlaygroundLayout
      title="Skeleton"
      description="Placeholders in the shape of what is still loading."
      configPanel={
        <ConfigWrapper>
          <SelectField label="Shape" value={shape} options={[{ value: 'card', label: 'Card' }, { value: 'text', label: 'Text' }, { value: 'avatar', label: 'Avatar' }, { value: 'table', label: 'Table' }]} onChange={(v) => setShape(v as SkeletonShape)} />
          <SelectField label="Animation" value={animation} options={[{ value: 'pulse', label: 'Pulse' }, { value: 'wave', label: 'Wave' }, { value: 'none', label: 'None' }]} onChange={(v) => setAnimation(v as SkeletonAnimation)} />
        </ConfigWrapper>
      }
      preview={
        <>
          {shape === 'card' && <SkeletonCard lines={3} animation={animation} />}
          {shape === 'text' && <SkeletonText lines={3} animation={animation} />}
          {shape === 'avatar' && <SkeletonAvatar size="lg" animation={animation} />}
          {shape === 'table' && <SkeletonTable rows={4} columns={3} animation={animation} />}
        </>
      }
      usageCode={getSkeletonCode({ shape, animation })}
      setupCode={getSetupCode({ adapter: adapterType })}
    />
  );
}
