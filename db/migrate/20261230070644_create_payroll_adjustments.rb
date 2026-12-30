class CreatePayrollAdjustments < ActiveRecord::Migration[6.1]
  def change
    create_table :payroll_adjustments, charset: "utf8mb4", collation: "utf8mb4_bin" do |t|
      t.integer :event_id, null: false
      t.string :note, null: false
      t.float :hours, null: false
      t.string :billed_as, null: false
      t.timestamps
    end
    add_index :payroll_adjustments, :event_id
  end
end
