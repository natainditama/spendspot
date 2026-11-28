import React, { useRef } from "react";
import { type TextInput as RNTextInput } from "react-native";

import { Button } from "@spendspot/ui-components/button";
import { X } from "@spendspot/ui-components/icons";
import { Input } from "@spendspot/ui-components/input";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { SUPPORTED_CURRENCIES } from "../../constants/supported-currencies";
import { formatCurrency, formatCurrencyInput, type CurrencyCode } from "../../lib/utils/format-currency";
import type { AddTransactionAmountCardProps } from "./types";

/**
 * Returns quick increment values depending on the active currency.
 */
function getQuickAddValues(currency: CurrencyCode): number[] {
  switch (currency) {
    case "IDR":
      return [10000, 25000, 50000, 100000];
    case "USD":
    case "EUR":
      return [5, 10, 20, 50];
    case "SGD":
      return [5, 10, 25, 50];
    default:
      return [10000, 25000, 50000, 100000];
  }
}

/**
 * Formats quick chip button labels (e.g., "+10k" or "+$10").
 */
function formatQuickChipLabel(val: number, currency: CurrencyCode): string {
  if (currency === "IDR") {
    return `+${val / 1000}k`;
  }
  const symbol = SUPPORTED_CURRENCIES[currency]?.symbol ?? "$";
  return `+${symbol}${val}`;
}

/**
 * Hero Amount Input Card.
 * Clean, focused, large typography editable input with thousand separator formatting,
 * native number-pad keyboard, perfectly positioned remove button, and rapid 1-tap increment pills.
 */
export const AddTransactionAmountCard = ({
  amount,
  currency,
  onChangeAmount,
  error,
}: AddTransactionAmountCardProps) => {
  const inputRef = useRef<RNTextInput>(null);
  const currencySymbol = SUPPORTED_CURRENCIES[currency]?.symbol ?? "Rp";
  const quickValues = getQuickAddValues(currency);

  const handleTextChange = (text: string) => {
    // Sanitize non-numeric characters (removes dots, commas, currency symbols)
    const sanitized = text.replace(/[^0-9]/g, "");
    const parsed = sanitized ? parseInt(sanitized, 10) : 0;
    onChangeAmount(parsed);
  };

  const handleQuickAdd = (increment: number) => {
    onChangeAmount(amount + increment);
  };

  const handleClear = () => {
    onChangeAmount(0);
    (inputRef.current as any)?.focus?.();
  };

  // Human-readable formatted string for preview subtitle with dots and commas
  const displayAmount = amount > 0 ? formatCurrency(amount, currency) : `${currencySymbol} 0`;

  return (
    <YStack
      gap="$2"
      width="100%"
      borderWidth="$px"
      borderRadius="$6"
      alignItems="center"
      paddingVertical="$5"
      paddingHorizontal="$4"
      justifyContent="center"
      backgroundColor="$card"
      borderColor={error ? "$destructive" : "$border"}
    >
      {/* Currency Code Label */}
      <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={1.2} numberOfLines={1}>
        {currency}
      </SizableText>

      {/* Prominent Amount Input Container with absolute positioned Clear Button */}
      <XStack width="100%" position="relative" alignItems="center" justifyContent="center" minHeight={60}>
        <Input
          ref={inputRef as any}
          height={60}
          width="75%"
          fontSize={40}
          borderWidth={0}
          placeholder="0"
          outlineWidth={0}
          letterSpacing={-1}
          returnKeyType="done"
          textAlign="center"
          selectTextOnFocus
          fontWeight="800"
          lineHeight={60}
          color="$foreground"
          keyboardType="number-pad"
          borderColor="transparent"
          outlineColor="transparent"
          backgroundColor="transparent"
          onChangeText={handleTextChange}
          placeholderTextColor="$mutedForeground"
          value={amount > 0 ? formatCurrencyInput(amount, currency) : ""}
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

        {amount > 0 && (
          <Button
            top="50%"
            right={8}
            width={32}
            height={32}
            transform={[
              {
                translateY: "-50%",
              },
            ]}
            position="absolute"
            variant="destructive"
            buttonSize="icon-sm"
            onPress={handleClear}
            alignItems="center"
            borderRadius="$full"
            justifyContent="center"
            accessibilityLabel="Clear amount"
          >
            <X size={16} color="$mutedForeground" />
          </Button>
        )}
      </XStack>

      {/* Formatted Preview Subtitle with dots and commas */}
      <Paragraph size="$2" fontWeight="500" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
        {displayAmount}
      </Paragraph>

      {/* Quick Add Pills */}
      <XStack gap="$2" flexWrap="wrap" justifyContent="center" marginTop="$1">
        {quickValues.map((val) => (
          <Button
            key={`quick-${val}`}
            variant="outline"
            buttonSize="sm"
            height={32}
            borderRadius="$full"
            borderColor="$border"
            paddingHorizontal="$3"
            onPress={() => handleQuickAdd(val)}
          >
            <SizableText size="$2" fontWeight="600" color="$foreground" letterSpacing={0} numberOfLines={1}>
              {formatQuickChipLabel(val, currency)}
            </SizableText>
          </Button>
        ))}
      </XStack>

      {/* Error Message */}
      {error && (
        <SizableText
          size="$2"
          fontWeight="600"
          color="$destructive"
          letterSpacing={0}
          numberOfLines={1}
          textAlign="center"
        >
          {error}
        </SizableText>
      )}
    </YStack>
  );
};
