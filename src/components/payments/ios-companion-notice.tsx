import { Text, View } from 'react-native';

import {
  IOS_COMPANION_BODY,
  IOS_COMPANION_TITLE,
} from '@/lib/payments-gate';

type IosCompanionNoticeProps = {
  title?: string;
  body?: string;
  className?: string;
};

export function IosCompanionNotice({
  title = IOS_COMPANION_TITLE,
  body = IOS_COMPANION_BODY,
  className,
}: IosCompanionNoticeProps) {
  return (
    <View
      className={
        className ??
        'gap-2 rounded-[18px] border border-[#E7E5E4] bg-[#F7F7F5] px-4 py-4'
      }>
      <Text className="font-geist-semibold text-[15px] text-stone-title">{title}</Text>
      <Text className="font-geist text-[14px] leading-[20px] text-stone-body">{body}</Text>
    </View>
  );
}
