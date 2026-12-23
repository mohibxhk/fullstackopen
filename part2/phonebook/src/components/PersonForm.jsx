const PersonForm = ({ onSubmit, name, onNameChange, number, onNumberChange }) => (
  <form onSubmit={onSubmit}>
    <div>
      <label>
        name: <input value={name} onChange={onNameChange} required />
      </label>
    </div>
    <div>
      <label>
        number: <input value={number} onChange={onNumberChange} required />
      </label>
    </div>
    <button type="submit">add</button>
  </form>
)

export default PersonForm
