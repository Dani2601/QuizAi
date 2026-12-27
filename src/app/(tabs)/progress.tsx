import { type ComponentRef, useRef } from "react";
import { ScrollView, View } from "react-native";
import { History } from "../../components/quiz/History";
import { ProgressOverview } from "../../components/ProgressOverview";
import { Page, Label, Tap } from "../../components/ui";
import { useHistory } from "../../data/useHistory";

export default function Progress() {
  const history = useHistory();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const historyTop = useRef(0);
  const hasItems = !!history.items?.length;
  return (
    <Page tab scrollRef={scroll}>
      <View className="flex-row items-center justify-between flex-wrap gap-1">
        <Label bold size={26}>
          Study progress
        </Label>
        {hasItems && (
          <Tap
            onPress={() => scroll.current?.scrollTo({ y: historyTop.current })}
          >
            <Label bold size={14} tone="forest">
              History ↓
            </Label>
          </Tap>
        )}
      </View>
      {history.items && hasItems && <ProgressOverview items={history.items} />}
      <View
        onLayout={(event) => {
          historyTop.current = event.nativeEvent.layout.y;
        }}
      >
        <History {...history} />
      </View>
    </Page>
  );
}
