import '../styles/product-detail.css';
export default function SizeTable() {
    return (
        <div className="size-chart-box">
            <h4>Bảng chọn size giày</h4>
            <table>
                <thead>
                <tr>
                    <th>VN / EU</th>
                    <th>cm</th>
                    <th>US</th>
                </tr>
                </thead>
                <tbody>
                <tr><td>36</td><td>22.5</td><td>4.5</td></tr>
                <tr><td>37</td><td>23.0</td><td>5.5</td></tr>
                <tr><td>38</td><td>23.5</td><td>6.0</td></tr>
                <tr><td>39</td><td>24.5</td><td>7.0</td></tr>
                <tr><td>40</td><td>25.0</td><td>7.5</td></tr>
                <tr><td>41</td><td>25.5</td><td>8.5</td></tr>
                <tr><td>42</td><td>26.5</td><td>9.5</td></tr>
                <tr><td>43</td><td>27.0</td><td>10.0</td></tr>
                <tr><td>44</td><td>28.0</td><td>11.0</td></tr>
                </tbody>
            </table>
        </div>
    );
}