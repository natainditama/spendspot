import React from "react";
import { useTranslation } from "react-i18next";

import { FileText } from "@spendspot/ui-components/icons";
import { Input } from "@spendspot/ui-components/input";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import type { AddTransactionNoteCardProps } from "./types";

/**
 * Concise Optional Notes Card.
 * Allows adding brief memos like "Morning iced latte before commute meeting".
 * Kept minimal and clean to avoid cognitive overload.
 */
export const AddTransactionNoteCard = ({ notes, onChangeNotes }: AddTransactionNoteCardProps) => {
  const { t } = useTranslation("add-transaction");

  return (
    <YStack width="100%" gap="$2">
      <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={0.8} numberOfLines={1}>
        {t("notes.label").toUpperCase()}
      </SizableText>

      <XStack
        gap="$2"
        height={48}
        width="100%"
        borderRadius="$4"
        borderWidth="$px"
        alignItems="center"
        borderColor="$border"
        paddingHorizontal="$3"
        backgroundColor="$muted"
      >
        <FileText size={16} color="$mutedForeground" />
        <Input
          flex={1}
          fontSize="$3"
          height="100%"
          value={notes}
          color="$foreground"
          borderWidth={0}
          outlineWidth={0}
          returnKeyType="done"
          borderColor="transparent"
          outlineColor="transparent"
          backgroundColor="transparent"
          onChangeText={onChangeNotes}
          placeholder={t("notes.placeholder")}
          placeholderTextColor="$mutedForeground"
          focusStyle={{
            borderWidth: 0,
            outlineWidth: 0,
            borderColor: "transparent",
            outlineColor: "transparent",
          }}
          style={{
            outlineWidth: 0,
            outlineColor: "transparent",
          }}
        />
      </XStack>
    </YStack>
  );
};
