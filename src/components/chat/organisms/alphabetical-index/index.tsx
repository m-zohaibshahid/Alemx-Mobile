import React, { useRef, useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, PanResponder } from 'react-native';

interface AlphabeticalIndexProps {
  onLetterPress: (letter: string) => void;
  sections: string[];
}

const ALPHABET = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
  '#'
];

export function AlphabeticalIndex({
  onLetterPress,
  sections
}: AlphabeticalIndexProps) {
  const containerRef = useRef<View>(null);
  const [lastPressedLetter, setLastPressedLetter] = useState<string | null>(
    null
  );
  const containerLayout = useRef<{ height: number; pageY: number } | null>(null);

  const sectionsSet = useMemo(() => new Set(sections), [sections]);

  const handleTouch = useCallback((y: number) => {
    if (!containerLayout.current) {
      containerRef.current?.measure((x, top, width, height, pageX, pageY) => {
        containerLayout.current = { height, pageY };
        const relativeY = y - pageY;
        const letterHeight = height / ALPHABET.length;
        const index = Math.floor(relativeY / letterHeight);
        if (index >= 0 && index < ALPHABET.length) {
          const letter = ALPHABET[index];
          if (sectionsSet.has(letter) && lastPressedLetter !== letter) {
            setLastPressedLetter(letter);
            onLetterPress(letter);
          }
        }
      });
    } else {
      const { height, pageY } = containerLayout.current;
      const relativeY = y - pageY;
      const letterHeight = height / ALPHABET.length;
      const index = Math.floor(relativeY / letterHeight);
      if (index >= 0 && index < ALPHABET.length) {
        const letter = ALPHABET[index];
        if (sectionsSet.has(letter) && lastPressedLetter !== letter) {
          setLastPressedLetter(letter);
          onLetterPress(letter);
        }
      }
    }
  }, [sectionsSet, lastPressedLetter, onLetterPress]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: evt => {
        handleTouch(evt.nativeEvent.pageY);
      },
      onPanResponderMove: evt => {
        handleTouch(evt.nativeEvent.pageY);
      },
      onPanResponderRelease: () => {
        setLastPressedLetter(null);
      }
    })
  ).current;

  const handleLayout = useCallback(() => {
    containerRef.current?.measure((x, top, width, height, pageX, pageY) => {
      containerLayout.current = { height, pageY };
    });
  }, []);

  return (
    <View
      ref={containerRef}
      onLayout={handleLayout}
      className='absolute right-0 top-0 bottom-0 justify-center items-center px-2 py-4'
      {...panResponder.panHandlers}>
      {ALPHABET.map(letter => {
        const isActive = sectionsSet.has(letter);
        return (
          <TouchableOpacity
            key={letter}
            onPress={() => isActive && onLetterPress(letter)}
            activeOpacity={0.7}
            className='py-0.5'>
            <Text
              className={`text-[10px] font-inter font-medium ${
                isActive ? 'text-red' : 'text-txt-dm-secondary opacity-40'
              }`}>
              {letter}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

