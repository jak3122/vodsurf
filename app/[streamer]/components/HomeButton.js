"use client";
import { IconButton } from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import NextLink from "next/link";

export default function HomeButton() {
  return (
    <IconButton
      as={NextLink}
      href="/"
      aria-label="Back to home"
      icon={<ArrowBackIcon boxSize={5} />}
      variant="link"
      h="full"
      marginLeft={1}
      marginRight="auto"
      paddingX={2}
    />
  );
}
