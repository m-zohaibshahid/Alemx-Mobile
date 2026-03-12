import {
  ReelCreateData,
  ReelStickerData,
  ReelTextsData
} from 'navigation/screens/add-reel';
import { Text, View, TouchableOpacity, Modal } from 'react-native';
import PencilIcon from 'assets/svgs/pen.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import { useState } from 'react';
import FastImage from 'react-native-fast-image';

interface TextReelLineProps {
  stiker: ReelStickerData;
  index: number;
  widthLine: number;
  handleChangeStiker: () => void;
  reel: ReelCreateData;
  setReel: (text: any) => void;
}

function StickersReelLine({
  stiker,
  index,
  widthLine,
  handleChangeStiker,
  setReel,
  reel
}: TextReelLineProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  const handleLongPress = (event: any) => {
    const { pageY } = event.nativeEvent;
    setMenuPosition({ x: 0, y: pageY - 40 });
    setShowMenu(true);
  };

  const handleDeleteStiker = (index: number) => {
    if (!reel) return;

    setReel((prev: any) => {
      if (!prev) return prev;

      const updatedStickers = [...prev.content.stickers];
      updatedStickers.splice(index, 1);

      return {
        ...prev,
        content: {
          ...prev.content,
          stickers: updatedStickers
        }
      };
    });
  };

  return (
    <View className='relative'>
      {showMenu ? (
        <View
          className='rounded-2xl bg-blue-20 py-1 px-[10px] max-h-[48px] mb-2 flex-row items-center justify-between border border-blue-2'
          style={{ width: widthLine ? widthLine : '100%' }}>
          <TouchableOpacity
            onLongPress={handleLongPress}
            delayLongPress={200}
            activeOpacity={0.7}
            className='flex-1 mx-2'>
            <View className='border border-blue-2 bg-[#6427cd] h-[40px] px-[12px] rounded-2xl flex-row items-center w-full'>
              <View key={index} className='w-[30px] h-[30px]'>
                <FastImage
                  style={{ width: '100%', height: '100%' }}
                  source={{ uri: stiker.url }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onLongPress={handleLongPress}
          delayLongPress={200}
          activeOpacity={0.7}>
          <View
            className='border border-blue-2 bg-[#6427cd] py-[9px] px-[12px] rounded-2xl mb-2 flex-row items-center max-h-[48px] h-[48px]'
            style={{ width: widthLine }}>
            <View key={index} className='w-[30px] h-[30px]'>
              <FastImage
                style={{ width: '100%', height: '100%' }}
                source={{ uri: stiker.url }}
                resizeMode={FastImage.resizeMode.cover}
              />
            </View>
          </View>
        </TouchableOpacity>
      )}
      <Modal
        visible={showMenu}
        transparent
        animationType='fade'
        onRequestClose={() => setShowMenu(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
          className='flex-1'>
          <View
            className='flex-row px-[10px] py-[4px] bg-blue-20 w-[124px] rounded-2xl border border-blue-2'
            style={{
              position: 'absolute',
              top: menuPosition.y - 55,
              left: '50%',
              transform: [{ translateX: -62 }]
            }}>
            <TouchableOpacity
              className='flex-col w-1/2 h-[60px] justify-center items-center'
              onPress={() => {
                handleChangeStiker();
                handleDeleteStiker(index);
              }}>
              <PencilIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Change
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/2 h-[60px] justify-center items-center'
              onPress={() => handleDeleteStiker(index)}>
              <TrashIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

export default StickersReelLine;
