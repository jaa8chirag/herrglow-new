import { LeadsScreen } from "./LeadsScreen";

export default function LeadsPage(props: PageProps<"/admin/leads">) {
  return <LeadsScreen searchParams={props.searchParams} kind="leads" />;
}
