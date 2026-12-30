# Manual hour adjustments on an event's payroll page (events#finance).
class PayrollAdjustmentsController < ApplicationController
  def create
    @adjustment = PayrollAdjustment.new(adjustment_params)
    @adjustment.event = Event.find(params[:payroll_adjustment][:event_id])
    authorize! :create, @adjustment

    if @adjustment.save
      flash[:notice] = "Adjustment added."
    else
      flash[:error] = "Adjustment not added: #{@adjustment.errors.full_messages.to_sentence}."
    end
    redirect_to finance_event_path(@adjustment.event)
  end

  # Called in the background as fields change; answers with JSON.
  def update
    @adjustment = PayrollAdjustment.find(params[:id])
    authorize! :update, @adjustment

    if @adjustment.update(adjustment_params)
      head :no_content
    else
      render json: { errors: @adjustment.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @adjustment = PayrollAdjustment.find(params[:id])
    authorize! :destroy, @adjustment

    @adjustment.destroy
    flash[:notice] = "Adjustment deleted."
    redirect_to finance_event_path(@adjustment.event)
  end

  private
    def adjustment_params
      params.require(:payroll_adjustment).permit(:note, :hours, :billed_as)
    end
end
