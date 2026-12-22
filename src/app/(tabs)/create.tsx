import { Page, Label, c } from "../../components/ui";
import { Materials } from "../../components/Materials";
export default function Create() {
  return (
    <Page tab>
      <Label bold size={26}>
        Create a quiz
      </Label>
      <Label color={c.muted}>Choose a sample material to get started.</Label>
      <Materials choose />
    </Page>
  );
}
