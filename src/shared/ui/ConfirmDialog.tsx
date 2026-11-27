"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useRef, useState } from "react";
import { Button } from "./Button";

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Diálogo de confirmação para ações destrutivas, feito com o AlertDialog do Radix UI, que cuida de
 * foco (começa em "Cancelar"), Tab preso dentro do diálogo, Esc para cancelar e devolver o foco a quem abriu.
 */
export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  // O Radix também avisa "fechou" depois de confirmar; isso não deve contar como cancelamento.
  const confirmed = useRef(false);
  // Quem tinha o foco antes de abrir (o botão "Remover" da linha). O diálogo é aberto por estado, sem
  // `Trigger` do Radix, então é preciso guardar esse elemento para devolver o foco ao fechar.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  function handleOpenChange(open: boolean) {
    if (!open && !confirmed.current) onCancel();
  }

  function handleConfirm() {
    confirmed.current = true;
    onConfirm();
  }

  return (
    <AlertDialog.Root open onOpenChange={handleOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="animate-fade fixed inset-0 z-20 bg-[rgb(25_25_25/0.6)] backdrop-blur-[3px]" />
        <AlertDialog.Content
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener?.focus();
          }}
          className="bg-surface border-line animate-fade fixed top-1/2 left-1/2 z-30 w-[min(440px,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[28px] border p-7 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)]"
        >
          <AlertDialog.Title className="mb-2 text-xl font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted mb-6">{description}</AlertDialog.Description>
          <div className="flex flex-wrap gap-3">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">Cancelar</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="danger" onClick={handleConfirm}>
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
