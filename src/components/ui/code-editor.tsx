'use client';

import Editor, { type EditorProps } from '@monaco-editor/react';

import { cn } from '@/lib/utils';

type CodeEditorProps = Omit<
    EditorProps,
    'defaultLanguage' | 'language' | 'onChange' | 'value'
> & {
    className?: string;
    language?: string;
    onChange?: (value: string) => void;
    value: string;
};

export function CodeEditor({
    className,
    height = 360,
    language = 'typescript',
    onChange,
    options,
    value,
    ...props
}: CodeEditorProps) {
    return (
        <div
            className={cn(
                'border-input bg-background overflow-hidden rounded-md border',
                className,
            )}
        >
            <Editor
                height={height}
                language={language}
                onChange={(nextValue) => onChange?.(nextValue ?? '')}
                options={{
                    fontSize: 13,
                    lineNumbersMinChars: 3,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    tabSize: 2,
                    wordWrap: 'on',
                    ...options,
                }}
                theme="vs-dark"
                value={value}
                {...props}
            />
        </div>
    );
}
