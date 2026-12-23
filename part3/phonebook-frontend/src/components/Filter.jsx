const Filter = ({ value, onChange }) => (
  <div>
    <label>
      search by name: <input value={value} onChange={onChange} />
    </label>
  </div>
)

export default Filter
