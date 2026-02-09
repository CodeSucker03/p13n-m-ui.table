import Engine, { type State } from "sap/m/p13n/Engine";
import SelectionController, { type SelectionState } from "sap/m/p13n/SelectionController";
import MetadataHelper, { type MetadataObject } from "sap/m/p13n/MetadataHelper";
import Event from "sap/ui/base/Event";
import Control from "sap/ui/core/Control";
import SortController, { type SortState } from "sap/m/p13n/SortController";
import GroupController, { type GroupState } from "sap/m/p13n/GroupController";
import Sorter from "sap/ui/model/Sorter";
import ListBinding from "sap/ui/model/ListBinding";
import Table, { type $TableSettings } from "sap/ui/table/Table";
import type Column from "sap/ui/table/Column";
import type Label from "sap/m/Label";
import type { CompositeBindingInfo } from "../types/control";

/**
 * @namespace sample.p13n.app.control
 */

export interface P13nUiTableState extends State {
  Columns: SelectionState[];
  Sorter: SortState[];
  Groups: GroupState[];
}

interface StateChangeEventParameters {
  control: Control;
  state: P13nUiTableState;
}

export default class P13nUiTable extends Table {
  static renderer: string = "sap/ui/table/TableRenderer";

  private initialized: Promise<void>;

  private helper: MetadataHelper;

  private engine: Engine;

  constructor(id?: string, settings?: $TableSettings) {
    super(id, settings);
    this.engine = Engine.getInstance();
    this.initialized = new Promise((resolve: () => void): void => {
      this.attachEventOnce(
        "rowsUpdated",
        (): void => {
          this.initP13n();
          resolve();
        },
        this
      );
    });
  }

  private initP13n(): void {
    const columns: Column[] = this.getColumns();
    const columnsMetadata: MetadataObject[] = columns.map((column: Column, index: number) => {
      const Label = <Label>column.getLabel();
      const columnTemplate = <Control>column.getTemplate();
      console.log("Temp", columnTemplate);

      // For ui.table, we check the template's property binding directly
      let columnPath = "";
      if (columnTemplate) {
        // Check common properties where text is bound
        const BindingInfo: CompositeBindingInfo =
          columnTemplate.getBindingInfo("text") ||
          columnTemplate.getBindingInfo("value") ||
          columnTemplate.getBindingInfo("title");

        if (BindingInfo) {
          columnPath = BindingInfo.path || (BindingInfo.parts && BindingInfo.parts[0]?.path) || "";
        }
      }
      // console.log("label", Label?.getText())
      return {
        // Ensure you have id="someKey" or app:p13nKey="someKey" in your XML columns
        key: <string>column.data("p13nKey"),
        label: Label?.getText() || "",
        path: columnPath,
      };
    });

    this.helper = new MetadataHelper(columnsMetadata);

    console.log(columnsMetadata);

    this.engine.register(this, {
      helper: this.helper,
      controller: {
        Columns: new SelectionController({
          control: this,
          targetAggregation: "columns",
        }),
        Sorter: new SortController({
          control: this,
        }),
        Groups: new GroupController({
          control: this,
        }),
      },
    });

    this.engine.attachStateChange((event: Event) => {
      const parameters = <StateChangeEventParameters>event.getParameters();
      if (parameters.control === this) {
        this.onStateChange(parameters.state);
      }
    });
  }

  public onStateChange(state: P13nUiTableState) {
    this.getColumns().forEach((column: Column) => {
      // if the column is not in the state, it is not visible
      column.setVisible(
        state.Columns.some((selectionState: SelectionState) => {
          return column.data("p13nKey") === selectionState.key;
        })
      );
    });

    state.Columns.forEach(this.moveColum, this);

    const sorters: Sorter[] = [];

    state.Groups.forEach((groupState: GroupState) => {
      sorters.push(new Sorter(this.helper.getPath(groupState.key), undefined, true));
    });

    state.Sorter.forEach((sortState: SortState) => {
      sorters.push(new Sorter(this.helper.getPath(sortState.key), sortState.descending));
    });

    const listBinding = this.getBinding("rows") as ListBinding;
    listBinding?.sort(sorters);
  }

  private moveColum = (selectionState: SelectionState, index: number) => {
    const column: Column | undefined = this.getColumns().find((column: Column) => {
      return column.data("p13nKey") === selectionState.key;
    });

    if (column === undefined) return;
    const oldIndex: number = this.getColumns().indexOf(column);

    if (index !== oldIndex) {
      this.removeColumn(column);
      this.insertColumn(column, index);
    }
  };

  public async openP13n(event: Event) {
    await this.engine.show(this, ["Columns", "Sorter", "Groups"], {
      title: "Table Settings",
      source: event.getSource<Control>(),
    });
  }
}
