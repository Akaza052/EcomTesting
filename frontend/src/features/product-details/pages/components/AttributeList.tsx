
interface ProductAttribute {
  id: string;
  value: string;
  attribute: {
    id: string;
    name: string;
  };
}

interface AttributeListProps {
  attributes: ProductAttribute[];
}

function AttributeList({ attributes }: AttributeListProps) {
  if (!attributes || attributes.length === 0) {
    return <p>No product attributes available.</p>;
  }

  return (
    <section>
      <h2>Product Attributes</h2>

      <ul>
        {attributes.map((item) => (
          <li key={item.id}>
            <strong>{item.attribute.name}:</strong>{" "}
            {item.value}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default AttributeList;

